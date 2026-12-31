#!/usr/bin/env python3
"""Host-side JDY-23 BLE <-> QEMU virtio-serial TCP transparent bridge for RanaPet.

Works natively on:
  - Linux with BlueZ (`pip install bleak`)
  - Windows host (for WSL2 QEMU): run on Windows PowerShell with
      python scripts/ranapet_ble_bridge.py --host <WSL_IP> --port 5555

Protocol:
  - Connects to QEMU's `-chardev socket,host=0.0.0.0,port=5555,server=on,wait=off`
  - Auto-scans for the JDY-23 BLE module (GATT service 0xFFE0 / char 0xFFE1)
  - Performs zero-logic bidirectional byte forwarding; ALL protocol framing,
    CRC8 verification, legacy 1-byte fallback, and 50 ms burst-filter pacing
    execute inside the custom RanaOS AArch64 kernel (`src/kernel/drivers/ranapet.c`).
"""

import argparse
import asyncio
import sys

JDY23_SERVICE_UUID = "0000ffe0-0000-1000-8000-00805f9b34fb"
JDY23_CHAR_UUID = "0000ffe1-0000-1000-8000-00805f9b34fb"


async def find_jdy23(BleakScanner, name_hint: str, address: str):
    if address:
        print(f"[BLE-BRIDGE] Connecting directly to BLE address {address} ...", flush=True)
        return address

    print(f"[BLE-BRIDGE] Scanning for JDY-23 BLE module (name contains '{name_hint}' or service 0xFFE0)...", flush=True)
    devices = await BleakScanner.discover(timeout=6.0, return_adv=True)
    for addr, (dev, adv) in devices.items():
        dname = dev.name or ""
        uuids = [u.lower() for u in (adv.service_uuids or [])]
        if name_hint.lower() in dname.lower() or JDY23_SERVICE_UUID in uuids:
            print(f"[BLE-BRIDGE] Found RanaPet JDY-23: name='{dname}' addr={dev.address} rssi={adv.rssi}", flush=True)
            return dev.address
    return None


async def bridge_session(host: str, port: int, name_hint: str, address: str, char_uuid: str):
    try:
        from bleak import BleakClient, BleakScanner
    except ImportError:
        print("[BLE-BRIDGE] ERROR: 'bleak' is not installed. Run: pip install bleak", file=sys.stderr)
        return 1

    while True:
        target = await find_jdy23(BleakScanner, name_hint, address)
        if not target:
            print("[BLE-BRIDGE] JDY-23 not found; retrying in 3s...", flush=True)
            await asyncio.sleep(3.0)
            continue

        try:
            reader, writer = await asyncio.open_connection(host, port)
            print(f"[BLE-BRIDGE] Connected to QEMU TCP {host}:{port}", flush=True)
        except OSError as e:
            print(f"[BLE-BRIDGE] Waiting for QEMU TCP {host}:{port} ({e})...", flush=True)
            await asyncio.sleep(2.0)
            continue

        try:
            async with BleakClient(target, timeout=10.0) as client:
                print(f"[BLE-BRIDGE] BLE connected to {target} (char={char_uuid})", flush=True)

                def on_ble_notify(_sender, data: bytearray):
                    try:
                        writer.write(bytes(data))
                    except Exception:
                        pass

                await client.start_notify(char_uuid, on_ble_notify)

                while client.is_connected:
                    try:
                        chunk = await asyncio.wait_for(reader.read(256), timeout=0.5)
                    except asyncio.TimeoutError:
                        continue
                    if not chunk:
                        print("[BLE-BRIDGE] QEMU TCP disconnected.", flush=True)
                        break
                    # JDY-23 BLE ATT MTU safe chunking (<=20 bytes per write)
                    for i in range(0, len(chunk), 20):
                        await client.write_gatt_char(char_uuid, chunk[i : i + 20], response=False)
                        if len(chunk) > 20:
                            await asyncio.sleep(0.01)

                await client.stop_notify(char_uuid)
        except Exception as e:
            print(f"[BLE-BRIDGE] Link interrupted ({e}); reconnecting in 2s...", flush=True)
        finally:
            try:
                writer.close()
                await writer.wait_closed()
            except Exception:
                pass
            await asyncio.sleep(2.0)


def main():
    ap = argparse.ArgumentParser(description="RanaPet JDY-23 BLE <-> QEMU TCP transparent bridge")
    ap.add_argument("--host", default="127.0.0.1", help="QEMU TCP host (use WSL2 IP when running on Windows)")
    ap.add_argument("--port", type=int, default=5555, help="QEMU virtio-serial TCP port (default 5555)")
    ap.add_argument("--name", default="JDY", help="BLE device name substring to match (default 'JDY')")
    ap.add_argument("--address", default="", help="Optional explicit BLE MAC/UUID address")
    ap.add_argument("--char", default=JDY23_CHAR_UUID, help="GATT transparent UART characteristic UUID")
    args = ap.parse_args()

    try:
        return asyncio.run(bridge_session(args.host, args.port, args.name, args.address, args.char))
    except KeyboardInterrupt:
        print("\n[BLE-BRIDGE] Stopped by user.")
        return 0


if __name__ == "__main__":
    sys.exit(main())
