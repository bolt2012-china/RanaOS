# RanaOS：在自制 4 核 AArch64 内核上玩 GBA 游戏

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Course](https://img.shields.io/badge/SJTU-OS%20Course%20Lab-blue.svg)](https://github.com/SJTU-IPADS/OS-Course-Lab)
[![RanaPet](https://img.shields.io/badge/Hardware-RanaPet-ff69b4.svg)](https://github.com/bolt2012-china/RanaPet)

RanaOS 是使用 C 与 AArch64 汇编从零编写的 4 核抢占式操作系统内核，运行于 QEMU `virt`（Cortex-A72 + GICv2）平台。系统以 **4 核固定亲和性分工** 保障实时多媒体并发：Core 0 负责 800×600 HUD 合成、输入路由、PV-GPU 调度与外设通信；Core 1 独占运行移植自 mGBA 0.10.3 的 GBA 游戏模拟器；Core 2 独立解码并混音播放背景音乐与语音；Core 3 运行受 `TTBR0_EL1` 地址隔离保护的 EL0 用户程序。

除核心游戏与独立后台音乐外，内核还完整实现了 EL0/EL1 特权隔离与 29 个系统调用、持久化文件系统 SimpleFS、传递式优先级继承互斥锁（PIP）、`mmap` 按需分页与写时复制 `fork`、驱动 Live2D 角色的半虚拟化 GPU 调度器（PV-GPU），以及经蓝牙控制真实机器猫 RanaPet 的内核协议栈（无真猫时可用配套 Android App 验证）。

公开名称定为 **RanaOS**：和机器猫仓库 [RanaPet](https://github.com/bolt2012-china/RanaPet) 共用 “Rana / 要乐奈” 这一身份，同时标明这是一台能跑游戏、混音和外设协议的操作系统，而不是桌宠固件本身。自研代码以 MIT 开源；第三方组件与角色素材见 [`LICENSE`](LICENSE)、[`NOTICE`](NOTICE) 和 [`ACKNOWLEDGEMENTS.md`](ACKNOWLEDGEMENTS.md)。

- 架构设计、测试总结与问题复盘：[`report.md`](report.md)
- 完整自动化与手动测试记录：[`tests/README.md`](tests/README.md)
- 致谢（学校、课程仓库、RanaPet）：[`ACKNOWLEDGEMENTS.md`](ACKNOWLEDGEMENTS.md)

## 运行效果预览

| 启动器（800×600 原生帧缓冲） | GBA 游戏 + 独立 BGM + 实时 HUD | PV-GPU WebGL2 Live2D + RanaPet 联动 |
| :---: | :---: | :---: |
| ![RanaOS Launcher](docs/images/01_launcher.png) | ![RanaOS GBA Gameplay + BGM HUD](docs/images/02_gba_bgm_hud.png) | ![RanaOS Live2D + PV-GPU + RanaPet](docs/images/03_live2d_pvgpu.png) |
| 开机即入双模式卡片启动器，底部实时展示 4 核与 512 MB 内存状态 | Core 1 运行 mGBA 0.10.3（Javreak-Out），Core 2 同步混音播 BGM，Core 0 绘制实时 HUD | PV-GPU 共享环驱动硬件 WebGL2 Cubism 5 渲染要乐奈，联动 Core 2 语音口型与 BLE 机器猫 |

### 系统 4 核架构与定量基准

![RanaOS 4-Core SMP Architecture](docs/images/04_architecture.svg)

| 核 | 常驻职责 | 关键机制 |
|----|----------|----------|
| Core 0 | HUD 合成、键鼠输入、PV-GPU 调度、RanaPet/RanaLink 通信 | VirtIO-GPU / Input / Serial、PV-GPU 共享内存命令环 |
| Core 1 | mGBA 模拟器主循环（Javreak-Out，支持 F5/F6 即时存档） | Freestanding `libc_shim`、无锁 SPSC 音频队列 |
| Core 2 | WAV/MP3 解码与 48 kHz 三路混音（BGM + GBA 音效 + 语音） | 8 槽异步 VirtIO-Sound、语音期间 BGM 暂停续播与口型包络 |
| Core 3 | EL0 用户进程（`shell.elf`、`petctl.elf`、测试程序） | 4 级页表隔离、ELF64 加载、VMA 按需分页、COW `fork`、PIP 互斥锁 |

![RanaOS Quantitative Kernel Benchmarks](docs/images/05_benchmarks.svg)

---

## 1. 快速开始

```bash
sudo apt-get install -y gcc-aarch64-linux-gnu binutils-aarch64-linux-gnu make python3 qemu-system-arm  # Ubuntu 24.04
make -j$(nproc)                 # 编译内核与 EL0 程序，生成 32 MB 磁盘镜像 resources/disk.img
./scripts/run_qemu.sh           # 启动（有图形环境时打开原生窗口，否则启动 Web GUI）
python3 scripts/run_tests.py    # 运行全部 10 项自动测试，无需显示器、声卡和蓝牙
```

开机进入启动器：按 `1` 玩 GBA 游戏，按 `2` 进入 Live2D 角色与 RanaPet 界面。

---

## 2. 环境

| 项目 | 要求 | 开发与测试实际使用 |
|------|------|--------------------|
| 系统 | Linux x86_64（原生、虚拟机或 WSL2） | WSL2 Ubuntu 20.04.6 与 Ubuntu 24.04.5，Linux 6.18 |
| 交叉工具链 | `gcc-aarch64-linux-gnu`、`binutils-aarch64-linux-gnu` | `aarch64-linux-gnu-gcc` 9.4.0 |
| QEMU | `qemu-system-aarch64` **≥ 8.2.0** | 9.1.2（20.04，自编译）；8.2.2（24.04，apt） |
| 其他 | `make`、`python3` ≥ 3.8（只用标准库） | Python 3.8.10 / 3.12 |

以下组件是可选的，缺少时对应功能不可用，其余功能照常工作：

| 可选组件 | 用途 |
|----------|------|
| Chrome / Chromium | 原生窗口中的 Live2D 角色（后台无头渲染，见 2.2） |
| Chrome / Edge | Web GUI，以及网页中的 Web Bluetooth |
| `pip install bleak` + 蓝牙适配器 | 连接真猫或手机（见第 5 节）；WSL2 下装在 **Windows** 的 Python 里 |
| Android 手机 | 没有真猫时验证蓝牙通信，App 在仓库内（见 5.3） |

### 2.1 QEMU 版本与显示方式

Ubuntu 20.04/22.04 软件源中的 QEMU 低于 8.2，需要自行编译或换用更新的发行版。Ubuntu 24.04 的 `apt install qemu-system-arm` 提供 8.2.2，自带 GTK/SDL 显示和 PulseAudio/PipeWire 音频后端。可以这样检查：

```bash
qemu-system-aarch64 -display help    # 原生窗口需要 gtk 或 sdl
qemu-system-aarch64 -audiodev help   # 扬声器输出需要 pa / pipewire / alsa / sdl 之一
```

`run_qemu.sh` 自动选择显示方式：QEMU 有 GTK/SDL 且存在 `$DISPLAY`/`$WAYLAND_DISPLAY` 时打开原生窗口，否则启动 Web GUI（浏览器打开 `http://127.0.0.1:6080`）。两种方式都经过内核里同一套 virtio-gpu、virtio-keyboard、virtio-sound 驱动：Web GUI 由宿主机脚本以共享内存读取客体帧缓冲，经 QMP 注入按键，并把 virtio-sound 的 PCM 推流到浏览器。原生窗口已在 Ubuntu 24.04（WSLg）上验证。

### 2.2 原生窗口中的 Live2D

Live2D 角色由 `scripts/pvgpu_host.py` 在后台启动无头 Chrome/Chromium 渲染，画面写回客体内存后由内核合成进窗口（原理见 report.md §4.6）。脚本会自动查找 `google-chrome`、`chromium` 以及 playwright 安装的浏览器，也可以用 `RANAOS_CHROME=/path/to/chrome` 指定。找不到浏览器时，角色区域只显示“等待渲染器”提示。

Ubuntu 24.04 上没有 Chrome 时，可以用 playwright 装一份独立的 Chromium（国内网络用清华 pip 镜像和 npmmirror）：

```bash
sudo apt-get install -y python3-venv
sudo python3 -m venv /opt/ranaos-pw
sudo /opt/ranaos-pw/bin/pip install -i https://pypi.tuna.tsinghua.edu.cn/simple playwright
sudo env PLAYWRIGHT_BROWSERS_PATH=/opt/ms-playwright \
     PLAYWRIGHT_DOWNLOAD_HOST=https://npmmirror.com/mirrors/playwright \
     /opt/ranaos-pw/bin/python -m playwright install --with-deps chromium
```

---

## 3. 构建、运行与测试

所有命令都在本目录（包含 `Makefile` 的目录）执行。

```bash
make -j$(nproc)                                # 构建
./scripts/run_qemu.sh                          # 默认：自动选择显示方式，自动启动 Live2D 后端和蓝牙代理
./scripts/run_qemu.sh --web --web-port 6080    # 强制使用 Web GUI
./scripts/run_qemu.sh --headless --wav out.wav # 无界面运行，把系统音频录成 WAV
./scripts/run_qemu.sh --live2d off             # 原生窗口不启动 Live2D 后端
./scripts/run_qemu.sh --link-agent off         # 不启动蓝牙代理（按钮保留，点击时提示代理未运行）
./scripts/run_qemu.sh --audio-latency 200000   # 宿主机音频缓冲（微秒，默认 100000），声音断续时调大
python3 scripts/run_tests.py                   # 全部自动测试（T01–T07、T09–T11），结果写入 tests/test_results.md
python3 scripts/run_tests.py --case T07        # 单独运行一项
python3 scripts/run_tests.py --list            # 列出所有用例
make test                                      # 构建后运行全部测试
make clean                                     # 删除 build/ 与磁盘镜像
```

更换游戏或音乐：把 ROM 放到 `resources/roms/game.gba`，或把 `.wav`/`.mp3` 放进 `resources/music/`，再执行 `make` 重新生成磁盘镜像。

### 3.1 打包与端到端验证

```bash
./scripts/package.sh <学号> <姓名>
```

脚本生成 `<学号>_<姓名>_Project.zip`（顶层目录 `<学号>_<姓名>_Project/`，不含 `build/` 和可重新生成的 `disk.img`），然后在临时目录中解压，从源码重新 `make`，再运行全部自动测试；全部通过才输出 `clean-room check passed`。加 `--no-verify` 只打包、不验证。

---

## 4. 操作说明

### 4.1 键盘

`Esc` 返回启动器，`Tab` 在游戏和角色界面之间切换。

| 场景 | 按键 | 功能 |
|------|------|------|
| GBA | 方向键 / `W A S D` | 十字键 |
| | `Z` / `J` / `Space` | A |
| | `X` / `K` | B |
| | `Enter` | Start |
| | `Backspace` / `Shift` | Select |
| | `Q` / `E` | L / R |
| | `F5` / `F6` | 即时存档 / 读档（`/saves/slot1.state`） |
| | `F8` | 重置游戏 |
| | `N` | 下一首 BGM |
| 任意界面 | `P` | 背景音乐播放 / 暂停 |
| | `M` | 静音 / 取消静音 |
| | `[` / `]` | 音量 −10 / +10 |
| 角色界面 | `G` / `Space` / `F1` | 打招呼 |
| | `D` / `S` / `↓` / `F2` | 趴下 |
| | `E` / `W` / `↑` / `F3` | 吃抹茶糖 |
| | `X` / `F4` | 站立（默认姿态） |
| | `B` / `H` | 连接或断开真猫 / 手机（也可以用鼠标点击按钮） |

### 4.2 串口 shell（EL0 `shell.elf`）

启动 QEMU 的终端就是串口，在 `rana>` 提示符下输入：

| 命令 | 作用 |
|------|------|
| `help` | 列出命令 |
| `sysinfo` / `ps` | 系统概况 / 各核任务与负载 |
| `perf` | 调度剖析：上下文切换、唤醒延迟、PIP 提升次数、音频超时、缺页与 COW 统计 |
| `ls` / `cat <path>` / `rm <path>` | 文件操作，如 `cat /logs/pet.log` |
| `bgm play \| pause \| next \| vol <0-100> \| status` | 控制背景音乐 |
| `gba save \| load \| reset \| status` | 控制 GBA |
| `pet greet \| liedown \| matcha \| stand \| ping \| state` | 经 `SYS_PET_CMD` 向 RanaPet 下发蓝牙指令、探测协议并写入 `/logs/pet.log` |
| `link ble \| phone \| off \| status` | 连接真猫 / 手机、断开、查看连接状态 |
| `gpuinfo` | PV-GPU 状态：后端、策略、高/低优先级等待时间、抢占次数 |
| `gpupolicy prio \| fifo`，`gpustress on \| off` | 切换 GPU 调度策略、开关低优先级压力负载 |
| `poweroff` | 关机 |

---

## 5. 蓝牙：连接真猫或手机

### 5.1 一键连接

角色界面右下角的 **RANAPET LINK** 面板有两个按钮：

| 按钮 | 快捷键 | 连接对象 |
|------|--------|----------|
| REAL CAT | `B` | 真实的 RanaPet 机器猫（BLE 串口服务 FFE0） |
| PHONE | `H` | 运行配套 App 的 Android 手机（Nordic UART Service），没有真猫时用（见 5.3） |

再次点击已连接的按钮即断开。面板显示代理是否在线（`AGENT ON`）、连接状态（`SCANNING` → `CONNECTING` → `CONNECTED`）、失败原因，以及当前协议（`AI-CRC8` 或 `BLE-1B`）和收发计数。

### 5.2 蓝牙代理

`run_qemu.sh` 会自动在后台启动 `scripts/ranapet_link_agent.py`，并在终端打印 `Cat link agent: ...`。代理只负责蓝牙收发，在 QEMU 的两个 virtio-serial 端口和蓝牙设备之间转发字节；协议本身全部在内核中实现。

- **原生 Linux**：代理用本机 `python3` 运行，需要 `pip install bleak` 和 BlueZ。
- **WSL2**：WSL 里没有蓝牙。脚本通过 WSL 互操作直接运行 Windows 上的 `python.exe` / `py.exe`，由 Windows 的蓝牙栈完成通信；代理脚本从 WSL 内读取，工作目录也留在 WSL 内，不进入任何 Windows 盘。需要在 Windows 中执行一次 `pip install bleak`。Python 不在 Windows PATH 中时，可以指定完整路径，例如：
  ```bash
  export RANAPET_WIN_PYTHON=/mnt/d/Python313/python.exe
  ```
  检查是否可用（输出 `ble-ok` 即可）：
  ```bash
  python.exe "$(wslpath -w scripts/ranapet_link_agent.py)" --check
  ```
- **没有 bleak**：按钮照常显示，点击后面板给出 `need: pip install bleak`。

代理的每条日志都以 `[LINK-AGENT]` 开头，打印在运行 `run_qemu.sh` 的终端中，包括扫描结果、连接状态，以及每次收发的字节（`phone TX: 43` 等）。可用的环境变量：

| 变量 | 作用 | 默认 |
|------|------|------|
| `RANAPET_BLE_NAME` / `RANAPET_BLE_ADDR` | 按名称片段 / 地址查找真猫 | 名称含 `JDY` 或广播 FFE0 服务 |
| `RANAPET_PHONE_NAME` / `RANAPET_PHONE_ADDR` | 按名称片段 / 地址查找手机 | 名称含 `Rana` 或广播 NUS 服务 |
| `RANAPET_WIN_PYTHON` | WSL2 下使用的 Windows Python（名称或完整路径，可列多个） | `python.exe py.exe` |

**连接真猫**：小猫开机并放在几米以内，点击 REAL CAT，连上后按 `G/D/E/X`，小猫做出对应动作。

### 5.3 用手机验证蓝牙通信（没有真猫时）

手机运行配套 App **RanaPet BLE**，扮演小猫的蓝牙模块。RanaOS 发出的每条动作指令经真实的蓝牙无线链路送到手机，App 在屏幕上显示收到的原始字节和解码后的动作。

**安装 App**（需要 Android 5.0 以上、支持 BLE 广播的手机）：

1. 把仓库中的 [`tools/ranapet_phone_app/RanaPetMonitor.apk`](tools/ranapet_phone_app/RanaPetMonitor.apk)（约 17 KB）传到手机，例如用数据线、微信/QQ 文件传输或网盘。
2. 在手机上点开安装；系统提示时，允许当前文件管理器或聊天软件“安装未知应用”。
3. 安装后桌面出现 **RanaPet BLE**（包名 `com.ranaos.petmonitor`）。

App 由本项目自行编写，源码在同一目录，可以从源码重新构建（见 [`tools/ranapet_phone_app/`](tools/ranapet_phone_app/) 中的 `setup_toolchain.sh` 与 `build.sh`）。

**验证步骤**：

1. 打开手机蓝牙，打开 RanaPet BLE，点击 **开始广播**，在权限弹窗中点允许。状态显示“正在广播”，日志显示“BLE 广播开启成功”。App 会自动开启 Nordic UART Service（`6E400001`），不需要任何手动配置。
2. 电脑上运行 `./scripts/run_qemu.sh`，按 `2`，点击 **PHONE**（或按 `H`）。面板依次显示 `phone SCANNING`、`phone CONNECTING`、`phone CONNECTED`，手机状态变为“已连接”。
3. 按 `G`：手机先收到 8 字节的 AI-CRC8 探测帧，例如 `AA 55 01 03 02 43 01 ED`，显示 `AI-CRC8: 打招呼 GREET (0x43) ... CRC OK`。手机不回应答，约 250 ms 后内核降级，手机再收到单字节 `43`，显示 `BLE-1B: 打招呼 GREET (0x43)`。电脑面板显示 `Proto:BLE-1B`。
4. 按 `D` / `E` / `X`：手机分别收到 `32` / `40` / `31`，显示趴下、吃抹茶糖、站立。
5. 电脑终端中的 `[LINK-AGENT] phone TX: ...` 应与手机日志中的 `RX` 逐字节一致。再次点击 PHONE 断开，手机显示“连接已断开”。

完整的预期现象、shell 核对方法和常见失败处理见 [`tests/README.md` 的 M04](tests/README.md#m04)。

### 5.4 Web GUI 中的蓝牙

Web GUI 中也可以点击 **Connect Real Cat (BLE)**，用 Chrome/Edge 的 Web Bluetooth 直接连接小猫；或者用 `./scripts/run_qemu.sh --web --external-pet` 启动，再运行命令行桥 `python3 scripts/ranapet_ble_bridge.py --host 127.0.0.1 --port 5555`。

---

## 6. 目录结构

```
.
├── README.md                 # 本文件
├── report.md                 # 项目报告
├── LICENSE                   # 自研代码的 MIT 许可
├── NOTICE                    # 第三方许可与不可按 MIT 再分发的素材
├── ACKNOWLEDGEMENTS.md       # 致谢：上海交通大学课程与 RanaPet
├── demo.mp4                  # 演示视频
├── docs/images/              # 实机截屏与架构/基准对比图
├── Makefile
├── src/
│   ├── kernel/               # 内核：arch/ mm/ sched/ proc/ syscall/ drivers/ fs/ audio/ ui/ lib/
│   ├── apps/gba/             # GBA 接入层（Core 1 主循环、按键、音频、存档）
│   └── user/                 # EL0 运行库 ulib、shell、petctl
├── tests/
│   ├── README.md             # 完整测试记录
│   ├── test_results.md       # 自动生成的最近一次结果
│   ├── kernel/               # 内核态测试例程
│   └── apps/                 # EL0 测试程序
├── scripts/
│   ├── run_qemu.sh           # 启动 QEMU，以及 Live2D 后端和蓝牙代理
│   ├── run_tests.py          # 自动测试
│   ├── package.sh            # 打包与端到端验证
│   ├── mkfs.py               # 生成 SimpleFS 磁盘镜像
│   ├── gen_demo_music.py     # 合成演示用背景音乐
│   ├── pvgpu_host.py         # 原生窗口的 Live2D 渲染后端
│   ├── ranaos_web_gui.py     # Web GUI
│   ├── rana_live2d.js        # Live2D 网页渲染
│   ├── ranapet_link_agent.py # 一键连接的蓝牙代理（真猫 / 手机）
│   ├── ranapet_ble_bridge.py # 命令行蓝牙桥（Web GUI 用）
│   └── sync_from_wsl.sh      # 开发用：在 WSL 发行版之间同步代码
├── tools/ranapet_phone_app/  # 手机配套 App：RanaPetMonitor.apk、源码、构建脚本
├── resources/                # ROM、音乐、语音、Live2D 模型（disk.img 由 make 生成）
└── third_party/              # mGBA 0.10.3、dr_mp3、Live2D Cubism Core（来源见 report.md §7）
```

---

## 7. 开发附注：在多个 WSL 发行版之间同步

在一个发行版里改代码、在另一个发行版里运行时，在**运行的那一侧**执行：

```bash
./scripts/sync_from_wsl.sh --distro Ubuntu-20.04 \
    --src /home/bolt/OS-Course-Lab/OS-Labs/Project --dst ~/RanaOS
```

脚本让源发行版经 `wsl.exe` 直接输出 tar 流，在本地解包，不挂载任何目录，也不经过 C 盘或其他 Windows 盘。目标目录会变成源目录的精确副本（源中删除的文件这里也会删除），只保留 `build/` 和 `resources/disk.img` 以便增量编译。三个参数也可以用环境变量 `RANAOS_SYNC_DISTRO`、`RANAOS_SYNC_SRC`、`RANAOS_SYNC_DST` 设置。

---

## 8. 许可与致谢

自研内核、用户程序、测试、宿主机脚本和手机配套 App 按 [MIT](LICENSE) 发布。

感谢 **上海交通大学** 与 **IPADS 实验室** 的操作系统课程与公开实验仓库 [SJTU-IPADS/OS-Course-Lab](https://github.com/SJTU-IPADS/OS-Course-Lab)。本项目是课程大作业中独立编写的内核，课程材料本身仍遵循该仓库的木兰宽松许可证第 2 版。

感谢开源机器猫 [bolt2012-china/RanaPet](https://github.com/bolt2012-china/RanaPet)：蓝牙协议、动作字节和真机验证都建立在这套 STM32 + JDY-23 桌宠之上。

mGBA（MPL-2.0）、Live2D Cubism、要乐奈模型、「春日影」片段和 Javreak-Out ROM **不在 MIT 授权范围内**。完整清单见 [`NOTICE`](NOTICE)。
