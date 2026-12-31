#!/usr/bin/env python3
"""RanaPet link agent: lets the RanaOS GUI connect the real cat or a phone with one click.

The kernel talks to this agent over the virtserialport "ranalink.0" (QEMU TCP 5556,
line protocol below) and asks it to connect a transport. The agent then bridges that
transport onto the cat's byte port "ranapet.0" (QEMU TCP 5555), so the kernel's
AI-Bridge CRC8 / 1-byte fallback stack (src/kernel/drivers/ranapet.c) stays unchanged.

Transports:
  ble    real RanaPet over its JDY-23 / FFE0 BLE module (needs `pip install bleak`)
  phone  phone BLE UART (Nordic UART Service 6E400001 or FFE0, e.g. nRF Connect GATT server);
         proves the over-the-air BLE path when no cat is at hand

Line protocol ('\\n' terminated):
  guest -> agent: HELLO RanaOS 1 | CONNECT <transport> | DISCONNECT
  agent -> guest: AGENT <name> transports=<t1,t2,...> | STATE <transport> <IDLE|SCANNING|CONNECTING|CONNECTED|ERROR> [detail]

run_qemu.sh starts this automatically. On WSL it prefers a Windows Python that has bleak,
because WSL2 has no Bluetooth; Windows reaches the WSL QEMU ports via localhost forwarding.
"""

import argparse
import asyncio
import os
import sys
import time

AGENT_NAME = "ranapet-link"
JDY23_SERVICE_UUID = "0000ffe0-0000-1000-8000-00805f9b34fb"
JDY23_CHAR_UUID = "0000ffe1-0000-1000-8000-00805f9b34fb"
# Nordic UART Service (built-in preset in nRF Connect / LightBlue on Android & iOS)
NUS_SERVICE_UUID = "6e400001-b5a3-f393-e0a9-e50e24dcca9e"
NUS_RX_CHAR_UUID = "6e400002-b5a3-f393-e0a9-e50e24dcca9e"  # Central -> Phone (write)
NUS_TX_CHAR_UUID = "6e400003-b5a3-f393-e0a9-e50e24dcca9e"  # Phone -> Central (notify)
GENERIC_SERVICES = {
    "00001800-0000-1000-8000-00805f9b34fb",
    "00001801-0000-1000-8000-00805f9b34fb",
}
BLE_SCAN_S = 6.0
# The HUD shows 30 characters of detail; the toast shows 40
DETAIL_MAX = 46


def log(msg):
    print(f"[LINK-AGENT] {msg}", flush=True)


def bleak_status():
    try:
        import bleak  # noqa: F401
    except ImportError:
        return False, "need: pip install bleak"
    return True, ""


def _char_props(ch):
    return {p.lower() for p in ch.properties}


def _pick_from_chars(chars, prefer_write=None, prefer_notify=None):
    by_uuid = {ch.uuid.lower(): ch for ch in chars}
    write_ch = by_uuid.get(prefer_write) if prefer_write else None
    if write_ch is None or not _char_props(write_ch) & {"write", "write-without-response"}:
        write_ch = next((c for c in chars if _char_props(c) & {"write", "write-without-response"}), None)
    notify_ch = by_uuid.get(prefer_notify) if prefer_notify else None
    if notify_ch is None or not _char_props(notify_ch) & {"notify", "indicate"}:
        notify_ch = next((c for c in chars if _char_props(c) & {"notify", "indicate"}), None)
    return write_ch, notify_ch


def find_uart_chars(client, allow_phone_services=False):
    """Return (write_uuid, notify_uuid, use_response) for BLE UART.

    For the cat (`allow_phone_services=False`), require service FFE0 with both write and notify.
    For a phone (`allow_phone_services=True`), accept NUS (6E400001), FFE0, or any non-generic
    custom service with a writable characteristic (notify is optional so write-only tests work).
    """
    svcs = list(client.services)
    svc_map = {s.uuid.lower(): list(s.characteristics) for s in svcs}

    if allow_phone_services and NUS_SERVICE_UUID in svc_map:
        w, n = _pick_from_chars(svc_map[NUS_SERVICE_UUID], NUS_RX_CHAR_UUID, NUS_TX_CHAR_UUID)
        if w is not None:
            return w.uuid, (n.uuid if n else None), ("write-without-response" not in _char_props(w))

    if JDY23_SERVICE_UUID in svc_map:
        w, n = _pick_from_chars(svc_map[JDY23_SERVICE_UUID], JDY23_CHAR_UUID, JDY23_CHAR_UUID)
        if w is not None and (n is not None or allow_phone_services):
            return w.uuid, (n.uuid if n else None), ("write-without-response" not in _char_props(w))

    if allow_phone_services:
        for s in svcs:
            if s.uuid.lower() in GENERIC_SERVICES:
                continue
            w, n = _pick_from_chars(list(s.characteristics))
            if w is not None:
                return w.uuid, (n.uuid if n else None), ("write-without-response" not in _char_props(w))

    return None, None, True


class LinkAgent:
    def __init__(self, args):
        self.args = args
        self.ctrl_writer = None
        self.task = None          # Running transport session
        self.transport = "none"
        self.state = "IDLE"
        self.detail = "ready"
        self.transports = ["ble", "phone"]
        self.hosts = [h.strip() for h in args.host.split(",") if h.strip()]
        self.host = self.hosts[0]

    def send(self, line):
        if self.ctrl_writer is None:
            return
        try:
            self.ctrl_writer.write((line + "\n").encode("utf-8", "replace"))
        except Exception:
            pass

    def set_state(self, transport, state, detail=""):
        detail = " ".join(str(detail).split())[:DETAIL_MAX]
        self.transport, self.state, self.detail = transport, state, detail
        log(f"{transport} {state} {detail}")
        self.send(f"STATE {transport} {state} {detail}".rstrip())

    def announce(self):
        self.send(f"AGENT {AGENT_NAME} transports={','.join(self.transports)}")
        self.send(f"STATE {self.transport} {self.state} {self.detail}".rstrip())

    async def stop_session(self):
        if self.task and not self.task.done():
            self.task.cancel()
            try:
                await self.task
            except (asyncio.CancelledError, Exception):
                pass
        self.task = None

    async def connect(self, transport):
        await self.stop_session()
        if transport not in self.transports:
            self.set_state(transport, "ERROR", "transport not available")
            return
        runner = {"ble": self.run_ble, "phone": self.run_phone}[transport]
        self.task = asyncio.ensure_future(self.session(transport, runner))

    async def session(self, transport, runner):
        try:
            await runner()
            if self.state != "ERROR":
                self.set_state(transport, "IDLE", "link closed")
        except asyncio.CancelledError:
            self.set_state(transport, "IDLE", "disconnected")
            raise
        except Exception as e:  # Report every transport failure to the GUI instead of dying
            self.set_state(transport, "ERROR", f"{type(e).__name__}: {e}")

    async def open_pet_port(self):
        """QEMU's ranapet.0 chardev accepts one client; it only exists while a transport is up."""
        return await asyncio.open_connection(self.host, self.args.pet_port)

    async def _ble_bridge(self, transport, target, label, allow_phone_services):
        from bleak import BleakClient

        self.set_state(transport, "CONNECTING", target)
        async with BleakClient(target, timeout=10.0) as client:
            reader, writer = await self.open_pet_port()
            try:
                def on_notify(_sender, data):
                    try:
                        raw = bytes(data)
                        log(f"{transport} RX: {raw.hex(' ')}")
                        writer.write(raw)
                    except Exception:
                        pass

                write_uuid, notify_uuid, use_response = find_uart_chars(
                    client, allow_phone_services=allow_phone_services)
                if not write_uuid:
                    err = "no writable UART char" if allow_phone_services else "FFE0 has no write+notify UART pair"
                    self.set_state(transport, "ERROR", err)
                    return
                log(f"{transport} UART write={write_uuid[4:8]} response={use_response} "
                    f"notify={notify_uuid[4:8] if notify_uuid else 'none'}")
                if notify_uuid:
                    await client.start_notify(notify_uuid, on_notify)
                self.set_state(transport, "CONNECTED", f"{label} {target}")
                while client.is_connected:
                    try:
                        chunk = await asyncio.wait_for(reader.read(256), timeout=0.5)
                    except asyncio.TimeoutError:
                        continue
                    if not chunk:
                        break
                    log(f"{transport} TX: {chunk.hex(' ')}")
                    # Default ATT MTU: at most 20 bytes per write
                    for i in range(0, len(chunk), 20):
                        await client.write_gatt_char(write_uuid, chunk[i:i + 20], response=use_response)
                        if len(chunk) > 20:
                            await asyncio.sleep(0.01)
                if not client.is_connected:
                    self.set_state(transport, "ERROR", f"{label} disconnected")
            finally:
                writer.close()

    async def run_ble(self):
        ok, why = bleak_status()
        if not ok:
            self.set_state("ble", "ERROR", why)
            return
        from bleak import BleakScanner

        target = self.args.ble_address
        if not target:
            self.set_state("ble", "SCANNING", f"looking for '{self.args.ble_name}' / FFE0")
            try:
                found = await BleakScanner.discover(timeout=BLE_SCAN_S, return_adv=True)
            except Exception as e:
                self.set_state("ble", "ERROR", f"no Bluetooth adapter ({e})")
                return
            for _addr, (dev, adv) in sorted(found.items(), key=lambda kv: -(kv[1][1].rssi or -999)):
                name = dev.name or ""
                uuids = [u.lower() for u in (adv.service_uuids or [])]
                if self.args.ble_name.lower() in name.lower() or JDY23_SERVICE_UUID in uuids:
                    target = dev.address
                    log(f"found {name!r} {dev.address} rssi={adv.rssi}")
                    break
            if not target:
                self.set_state("ble", "ERROR", f"no RanaPet seen ({len(found)} BLE devs)")
                return
        await self._ble_bridge("ble", target, "RanaPet", allow_phone_services=False)

    async def run_phone(self):
        ok, why = bleak_status()
        if not ok:
            self.set_state("phone", "ERROR", why)
            return
        from bleak import BleakScanner

        target = self.args.phone_address
        if not target:
            hint = self.args.phone_name
            self.set_state("phone", "SCANNING", f"looking for '{hint}' / NUS")
            try:
                found = await BleakScanner.discover(timeout=BLE_SCAN_S, return_adv=True)
            except Exception as e:
                self.set_state("phone", "ERROR", f"no Bluetooth adapter ({e})")
                return
            for _addr, (dev, adv) in sorted(found.items(), key=lambda kv: -(kv[1][1].rssi or -999)):
                name = dev.name or ""
                uuids = [u.lower() for u in (adv.service_uuids or [])]
                if (hint and hint.lower() in name.lower()) or NUS_SERVICE_UUID in uuids:
                    target = dev.address
                    log(f"found phone {name!r} {dev.address} rssi={adv.rssi}")
                    break
            if not target:
                self.set_state("phone", "ERROR", f"no phone BLE ({len(found)} devs; use nRF/NUS)")
                return
        await self._ble_bridge("phone", target, "Phone", allow_phone_services=True)

    async def handle_line(self, line):
        parts = line.split()
        if not parts:
            return
        cmd = parts[0].upper()
        if cmd == "HELLO":
            log(f"guest says: {line}")
            self.announce()
        elif cmd == "CONNECT" and len(parts) >= 2:
            await self.connect(parts[1].lower())
        elif cmd == "DISCONNECT":
            had = self.transport
            await self.stop_session()
            if self.state != "IDLE":
                self.set_state(had, "IDLE", "disconnected")
        else:
            log(f"ignored: {line}")

    async def serve_once(self, reader, writer):
        self.ctrl_writer = writer
        self.announce()
        buf = b""
        while True:
            data = await reader.read(512)
            if not data:
                break
            buf += data
            while b"\n" in buf:
                raw, buf = buf.split(b"\n", 1)
                await self.handle_line(raw.decode("utf-8", "replace").strip())
        self.ctrl_writer = None
        await self.stop_session()

    async def run(self):
        ok, why = bleak_status()
        log(f"transports: {','.join(self.transports)}" + ("" if ok else f" (ble/phone: {why})"))
        deadline = time.monotonic() + self.args.wait
        while True:
            reader = writer = None
            for host in self.hosts:
                try:
                    reader, writer = await asyncio.wait_for(
                        asyncio.open_connection(host, self.args.link_port), timeout=2.0)
                    self.host = host
                    break
                except (OSError, asyncio.TimeoutError):
                    continue
            if writer is None:
                if time.monotonic() > deadline:
                    log(f"QEMU link port {','.join(self.hosts)}:{self.args.link_port} never came up; exiting")
                    return 1
                await asyncio.sleep(0.5)
                continue
            log(f"connected to RanaOS link port {self.host}:{self.args.link_port}")
            await self.serve_once(reader, writer)
            writer.close()
            if self.args.once:
                log("QEMU closed the link port; exiting")
                return 0
            deadline = time.monotonic() + self.args.wait
            log("link port closed; waiting for QEMU again")


def main():
    ap = argparse.ArgumentParser(description="RanaPet one-click link agent (real cat / phone over BLE)")
    ap.add_argument("--host", default="127.0.0.1", help="QEMU host; a comma list is tried in order (run_qemu.sh passes 127.0.0.1,<WSL IP> on WSL)")
    ap.add_argument("--link-port", type=int, default=5556, help="ranalink.0 control port (default 5556)")
    ap.add_argument("--pet-port", type=int, default=5555, help="ranapet.0 data port (default 5555)")
    ap.add_argument("--ble-name", default=os.environ.get("RANAPET_BLE_NAME", "JDY"), help="BLE name substring of the cat (default 'JDY')")
    ap.add_argument("--ble-address", default=os.environ.get("RANAPET_BLE_ADDR", ""), help="Skip scanning and connect to this cat BLE address")
    ap.add_argument("--phone-name", default=os.environ.get("RANAPET_PHONE_NAME", "Rana"), help="BLE name substring of the phone (default 'Rana')")
    ap.add_argument("--phone-address", default=os.environ.get("RANAPET_PHONE_ADDR", ""), help="Skip scanning and connect to this phone BLE address")
    ap.add_argument("--wait", type=float, default=60.0, help="Seconds to wait for QEMU's link port")
    ap.add_argument("--once", action="store_true", help="Exit when QEMU closes the link port (used by run_qemu.sh)")
    ap.add_argument("--check", action="store_true", help="Print whether BLE is usable here and exit (0 = usable)")
    ap.add_argument("--verbose", action="store_true")
    args = ap.parse_args()

    if args.check:
        ok, why = bleak_status()
        print("ble-ok" if ok else f"ble-unavailable: {why}")
        return 0 if ok else 1
    try:
        return asyncio.run(LinkAgent(args).run())
    except KeyboardInterrupt:
        return 0


if __name__ == "__main__":
    sys.exit(main())
