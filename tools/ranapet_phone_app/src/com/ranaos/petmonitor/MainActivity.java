package com.ranaos.petmonitor;

import android.Manifest;
import android.app.Activity;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothGatt;
import android.bluetooth.BluetoothGattCharacteristic;
import android.bluetooth.BluetoothGattDescriptor;
import android.bluetooth.BluetoothGattServer;
import android.bluetooth.BluetoothGattServerCallback;
import android.bluetooth.BluetoothGattService;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothProfile;
import android.bluetooth.le.AdvertiseCallback;
import android.bluetooth.le.AdvertiseData;
import android.bluetooth.le.AdvertiseSettings;
import android.bluetooth.le.BluetoothLeAdvertiser;
import android.content.Context;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Typeface;
import android.os.Build;
import android.os.Bundle;
import android.os.ParcelUuid;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

public class MainActivity extends Activity {
    private static final UUID NUS_SERVICE_UUID = UUID.fromString("6E400001-B5A3-F393-E0A9-E50E24DCCA9E");
    private static final UUID NUS_RX_CHAR_UUID = UUID.fromString("6E400002-B5A3-F393-E0A9-E50E24DCCA9E");
    private static final UUID NUS_TX_CHAR_UUID = UUID.fromString("6E400003-B5A3-F393-E0A9-E50E24DCCA9E");
    private static final UUID CCCD_UUID        = UUID.fromString("00002902-0000-1000-8000-00805F9B34FB");

    private static final int REQ_PERMS = 1001;

    private TextView statusView;
    private TextView actionView;
    private TextView statsView;
    private TextView logView;
    private ScrollView scrollView;
    private Button toggleBtn;

    private BluetoothManager btManager;
    private BluetoothAdapter btAdapter;
    private BluetoothLeAdvertiser advertiser;
    private BluetoothGattServer gattServer;

    private boolean running = false;
    private int rxCount = 0;
    private final StringBuilder logBuf = new StringBuilder();
    private final SimpleDateFormat timeFmt = new SimpleDateFormat("HH:mm:ss.SSS", Locale.US);

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        buildUi();
        btManager = (BluetoothManager) getSystemService(Context.BLUETOOTH_SERVICE);
        btAdapter = btManager != null ? btManager.getAdapter() : null;
        appendLog("就绪。请确保系统蓝牙已开启，然后点击「开始广播」。");
    }

    private void buildUi() {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(32, 32, 32, 32);
        root.setBackgroundColor(Color.parseColor("#F5F7FA"));

        TextView title = new TextView(this);
        title.setText("RanaPet 蓝牙接收监视器");
        title.setTextSize(20);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setTextColor(Color.parseColor("#1A202C"));
        root.addView(title);

        statusView = new TextView(this);
        statusView.setText("状态：未启动");
        statusView.setTextSize(15);
        statusView.setPadding(0, 12, 0, 8);
        statusView.setTextColor(Color.parseColor("#4A5568"));
        root.addView(statusView);

        actionView = new TextView(this);
        actionView.setText("等待 RanaOS 指令...");
        actionView.setTextSize(22);
        actionView.setTypeface(Typeface.DEFAULT_BOLD);
        actionView.setGravity(Gravity.CENTER);
        actionView.setPadding(24, 28, 24, 28);
        actionView.setTextColor(Color.WHITE);
        actionView.setBackgroundColor(Color.parseColor("#2B6CB0"));
        LinearLayout.LayoutParams ap = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        ap.setMargins(0, 8, 0, 12);
        root.addView(actionView, ap);

        statsView = new TextView(this);
        statsView.setText("已接收数据包：0  |  Service: 6E400001 (NUS)");
        statsView.setTextSize(13);
        statsView.setTextColor(Color.parseColor("#4A5568"));
        statsView.setPadding(0, 0, 0, 12);
        root.addView(statsView);

        LinearLayout btnRow = new LinearLayout(this);
        btnRow.setOrientation(LinearLayout.HORIZONTAL);

        toggleBtn = new Button(this);
        toggleBtn.setText("开始广播");
        toggleBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (running) stopBle();
                else startBleWithPermissions();
            }
        });
        LinearLayout.LayoutParams bp1 = new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f);
        bp1.setMargins(0, 0, 12, 0);
        btnRow.addView(toggleBtn, bp1);

        Button clearBtn = new Button(this);
        clearBtn.setText("清空日志");
        clearBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                rxCount = 0;
                logBuf.setLength(0);
                logView.setText("");
                actionView.setText("等待 RanaOS 指令...");
                actionView.setBackgroundColor(Color.parseColor("#2B6CB0"));
                statsView.setText("已接收数据包：0  |  Service: 6E400001 (NUS)");
            }
        });
        LinearLayout.LayoutParams bp2 = new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f);
        btnRow.addView(clearBtn, bp2);

        root.addView(btnRow);

        scrollView = new ScrollView(this);
        scrollView.setBackgroundColor(Color.parseColor("#1A202C"));
        scrollView.setPadding(20, 16, 20, 16);
        LinearLayout.LayoutParams sp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f);
        sp.setMargins(0, 16, 0, 0);

        logView = new TextView(this);
        logView.setTypeface(Typeface.MONOSPACE);
        logView.setTextSize(12);
        logView.setTextColor(Color.parseColor("#E2E8F0"));
        scrollView.addView(logView);
        root.addView(scrollView, sp);

        setContentView(root);
    }

    private void startBleWithPermissions() {
        List<String> needed = new ArrayList<>();
        if (Build.VERSION.SDK_INT >= 31) {
            if (checkSelfPermission(Manifest.permission.BLUETOOTH_ADVERTISE) != PackageManager.PERMISSION_GRANTED)
                needed.add(Manifest.permission.BLUETOOTH_ADVERTISE);
            if (checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT) != PackageManager.PERMISSION_GRANTED)
                needed.add(Manifest.permission.BLUETOOTH_CONNECT);
        } else if (Build.VERSION.SDK_INT >= 23) {
            if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED)
                needed.add(Manifest.permission.ACCESS_FINE_LOCATION);
        }
        if (!needed.isEmpty()) {
            requestPermissions(needed.toArray(new String[0]), REQ_PERMS);
            return;
        }
        startBle();
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_PERMS) {
            for (int r : grantResults) {
                if (r != PackageManager.PERMISSION_GRANTED) {
                    appendLog("错误：未授予蓝牙权限，无法启动广播。");
                    return;
                }
            }
            startBle();
        }
    }

    private void startBle() {
        if (btAdapter == null || !btAdapter.isEnabled()) {
            appendLog("错误：请先在系统设置中打开蓝牙。");
            return;
        }
        advertiser = btAdapter.getBluetoothLeAdvertiser();
        if (advertiser == null) {
            appendLog("错误：当前手机不支持 BLE 外设广播。");
            return;
        }

        try {
            gattServer = btManager.openGattServer(this, gattCallback);
            if (gattServer == null) {
                appendLog("错误：无法打开 GATT Server。");
                return;
            }
            BluetoothGattService svc = new BluetoothGattService(
                    NUS_SERVICE_UUID, BluetoothGattService.SERVICE_TYPE_PRIMARY);

            BluetoothGattCharacteristic rxChar = new BluetoothGattCharacteristic(
                    NUS_RX_CHAR_UUID,
                    BluetoothGattCharacteristic.PROPERTY_WRITE
                            | BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE,
                    BluetoothGattCharacteristic.PERMISSION_WRITE);

            BluetoothGattCharacteristic txChar = new BluetoothGattCharacteristic(
                    NUS_TX_CHAR_UUID,
                    BluetoothGattCharacteristic.PROPERTY_NOTIFY,
                    BluetoothGattCharacteristic.PERMISSION_READ);
            BluetoothGattDescriptor cccd = new BluetoothGattDescriptor(
                    CCCD_UUID,
                    BluetoothGattDescriptor.PERMISSION_READ | BluetoothGattDescriptor.PERMISSION_WRITE);
            txChar.addDescriptor(cccd);

            svc.addCharacteristic(rxChar);
            svc.addCharacteristic(txChar);
            gattServer.addService(svc);

            AdvertiseSettings settings = new AdvertiseSettings.Builder()
                    .setAdvertiseMode(AdvertiseSettings.ADVERTISE_MODE_LOW_LATENCY)
                    .setTxPowerLevel(AdvertiseSettings.ADVERTISE_TX_POWER_HIGH)
                    .setConnectable(true)
                    .build();

            AdvertiseData advData = new AdvertiseData.Builder()
                    .setIncludeDeviceName(false)
                    .addServiceUuid(new ParcelUuid(NUS_SERVICE_UUID))
                    .build();

            AdvertiseData scanResp = new AdvertiseData.Builder()
                    .setIncludeDeviceName(true)
                    .build();

            advertiser.startAdvertising(settings, advData, scanResp, advCallback);
            running = true;
            toggleBtn.setText("停止广播");
            setStatus("状态：正在广播（等待电脑点击 PHONE 连接）");
            appendLog("GATT Server 已启动，开始广播 NUS (6E400001)。");
        } catch (SecurityException e) {
            appendLog("权限异常：" + e.getMessage());
        } catch (Exception e) {
            appendLog("启动失败：" + e.getMessage());
        }
    }

    private void stopBle() {
        running = false;
        toggleBtn.setText("开始广播");
        try {
            if (advertiser != null) advertiser.stopAdvertising(advCallback);
        } catch (Exception ignored) {}
        try {
            if (gattServer != null) gattServer.close();
        } catch (Exception ignored) {}
        gattServer = null;
        setStatus("状态：已停止");
        appendLog("已停止广播并关闭 GATT Server。");
    }

    @Override
    protected void onDestroy() {
        stopBle();
        super.onDestroy();
    }

    private final AdvertiseCallback advCallback = new AdvertiseCallback() {
        @Override
        public void onStartSuccess(AdvertiseSettings settingsInEffect) {
            appendLog("BLE 广播开启成功。");
        }

        @Override
        public void onStartFailure(int errorCode) {
            appendLog("BLE 广播开启失败，错误码：" + errorCode);
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    stopBle();
                }
            });
        }
    };

    private final BluetoothGattServerCallback gattCallback = new BluetoothGattServerCallback() {
        @Override
        public void onConnectionStateChange(final BluetoothDevice device, int status, int newState) {
            final String addr = device != null ? device.getAddress() : "unknown";
            if (newState == BluetoothProfile.STATE_CONNECTED) {
                setStatus("状态：已连接 (" + addr + ")");
                appendLog("电脑已连接：" + addr);
            } else if (newState == BluetoothProfile.STATE_DISCONNECTED) {
                setStatus(running ? "状态：正在广播（已断开，等待重连）" : "状态：已停止");
                appendLog("连接已断开：" + addr + "  status=" + status + " (" + disconnectReason(status) + ")");
            }
        }

        @Override
        public void onCharacteristicWriteRequest(BluetoothDevice device, int requestId,
                                                 BluetoothGattCharacteristic characteristic,
                                                 boolean preparedWrite, boolean responseNeeded,
                                                 int offset, byte[] value) {
            appendLog("写入请求：char=" + characteristic.getUuid().toString().substring(4, 8)
                    + " len=" + (value == null ? 0 : value.length)
                    + " needResp=" + responseNeeded + " prepared=" + preparedWrite + " offset=" + offset);
            if (responseNeeded && gattServer != null) {
                try {
                    gattServer.sendResponse(device, requestId, BluetoothGatt.GATT_SUCCESS, offset, value);
                } catch (Throwable e) {
                    appendLog("回复写入失败：" + e);
                }
            }
            if (value == null || value.length == 0) return;
            try {
                handleIncomingBytes(value);
            } catch (Throwable e) {
                appendLog("处理数据异常：" + e);
            }
        }

        @Override
        public void onExecuteWrite(BluetoothDevice device, int requestId, boolean execute) {
            appendLog("执行写入：execute=" + execute);
            if (gattServer != null) {
                try {
                    gattServer.sendResponse(device, requestId, BluetoothGatt.GATT_SUCCESS, 0, null);
                } catch (Throwable ignored) {}
            }
        }

        @Override
        public void onMtuChanged(BluetoothDevice device, int mtu) {
            appendLog("MTU=" + mtu);
        }

        @Override
        public void onDescriptorWriteRequest(BluetoothDevice device, int requestId,
                                             BluetoothGattDescriptor descriptor,
                                             boolean preparedWrite, boolean responseNeeded,
                                             int offset, byte[] value) {
            if (responseNeeded && gattServer != null) {
                try {
                    gattServer.sendResponse(device, requestId, BluetoothGatt.GATT_SUCCESS, offset, null);
                } catch (SecurityException ignored) {}
            }
        }
    };

    private void handleIncomingBytes(final byte[] data) {
        final String hex = toHex(data);
        final String decoded = decodeProtocol(data);
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                rxCount++;
                statsView.setText("已接收数据包：" + rxCount + "  |  Service: 6E400001 (NUS)");
                actionView.setText(decoded);
                actionView.setBackgroundColor(Color.parseColor("#2F855A"));
                appendLog("RX [" + data.length + "B]: " + hex + "  ->  " + decoded);
            }
        });
    }

    private static String decodeProtocol(byte[] d) {
        // AI-CRC8: AA 55 SEQ CMD LEN PAYLOAD... CRC8
        if (d.length >= 6 && (d[0] & 0xFF) == 0xAA && (d[1] & 0xFF) == 0x55) {
            int seq = d[2] & 0xFF;
            int cmd = d[3] & 0xFF;
            int len = d[4] & 0xFF;
            if (d.length == 5 + len + 1) {
                int calc = crc8(d, 2, 3 + len);
                int got = d[5 + len] & 0xFF;
                String crcTag = (calc == got) ? "CRC OK" : "CRC ERR";
                if (cmd == 0x03 && len >= 1) {
                    return "AI-CRC8: " + actionName(d[5] & 0xFF) + " (seq=" + seq + ", " + crcTag + ")";
                }
                return "AI-CRC8: CMD=0x" + String.format(Locale.US, "%02X", cmd) + " (seq=" + seq + ", " + crcTag + ")";
            }
        }
        // BLE-1B single byte
        if (d.length == 1) {
            return "BLE-1B: " + actionName(d[0] & 0xFF);
        }
        return "RAW (" + d.length + " bytes)";
    }

    private static String disconnectReason(int status) {
        switch (status) {
            case 0:    return "正常断开";
            case 8:    return "连接超时（信号弱或对端无响应）";
            case 19:   return "电脑端主动断开";
            case 22:   return "手机端主动断开";
            case 62:   return "连接建立失败";
            case 133:  return "GATT 通用错误";
            default:   return "未知";
        }
    }

    private static String actionName(int code) {
        switch (code) {
            case 0x43: return "打招呼 GREET (0x43)";
            case 0x32: return "趴下 LIE_DOWN (0x32)";
            case 0x40: return "吃抹茶糖 MATCHA (0x40)";
            case 0x31: return "站立 STAND (0x31)";
            default:   return String.format(Locale.US, "未知动作 (0x%02X)", code);
        }
    }

    private static int crc8(byte[] data, int off, int len) {
        int crc = 0;
        for (int i = 0; i < len; i++) {
            crc ^= (data[off + i] & 0xFF);
            for (int b = 0; b < 8; b++) {
                crc = ((crc & 0x80) != 0) ? ((crc << 1) ^ 0x07) & 0xFF : (crc << 1) & 0xFF;
            }
        }
        return crc;
    }

    private static String toHex(byte[] data) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < data.length; i++) {
            if (i > 0) sb.append(' ');
            sb.append(String.format(Locale.US, "%02X", data[i] & 0xFF));
        }
        return sb.toString();
    }

    private void setStatus(final String text) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                statusView.setText(text);
            }
        });
    }

    private void appendLog(final String msg) {
        final String line = "[" + timeFmt.format(new Date()) + "] " + msg + "\n";
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                logBuf.append(line);
                logView.setText(logBuf.toString());
                scrollView.post(new Runnable() {
                    @Override
                    public void run() {
                        scrollView.fullScroll(View.FOCUS_DOWN);
                    }
                });
            }
        });
    }
}
