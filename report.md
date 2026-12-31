# RanaOS：在自制 AArch64 内核上玩 GBA 游戏 —— 项目报告

## 1. 项目概况与完成情况

| 项目 | 内容 |
|------|------|
| 姓名 / 学号 | 【待补】 / 【待补】 |
| 项目名称 | RanaOS —— 4 核 AArch64 自制内核：GBA 游戏 + 独立背景音乐 + 软硬件扩展 |
| 运行平台 | `qemu-system-aarch64 -machine virt,gic-version=2 -cpu cortex-a72 -smp 4 -m 512M`（QEMU ≥ 8.2） |
| 开发环境 | WSL2 Ubuntu 20.04.6（Linux 6.18）、QEMU 9.1.2、`aarch64-linux-gnu-gcc` 9.4.0、Python 3.8.10 |
| 代码规模 | 自研内核约 10.0k 行（C + 汇编，不含字体与位图数据），EL0 程序约 0.5k 行，测试约 1.3k 行（含测试脚本），宿主机脚本约 3.7k 行，手机配套 App 约 0.65k 行 |

### 1.1 设计目标

1. **让固定功能可靠地同时运行。** GBA 模拟很吃 CPU，音乐播放又对延迟敏感。把两者放在同一个核上，游戏一卡音乐就会断。所以内核从一开始就按 4 核设计：显示、GBA、音频、用户程序各占一个核，核间只通过无锁队列和共享缓冲交换数据。
2. **把课程里的核心机制做完整。** 不只是“能跑游戏”，还要有真正的用户态隔离、虚拟内存（按需分页、写时复制）、可阻塞的同步原语和持久化存储，并且每一项都有可以自动重复执行的测试。
3. **做一个看得见、摸得着的扩展。** 我手头有一只基于 STM32 + JDY-23 蓝牙模块的机器猫 RanaPet。扩展部分围绕它展开：内核实现机器猫的通信协议，同时在屏幕上用 Live2D 角色同步表演动作、播放语音。为了让图形工作也受内核调度，我设计了一个半虚拟化 GPU 调度器。为了让没有小猫的人也能验证蓝牙通信，我另写了一个 Android 配套 App，让手机扮演小猫的蓝牙模块。

### 1.2 完成情况

| 类别 | 功能 | 状态 | 测试 |
|------|------|------|------|
| 固定 | GBA 游戏（mGBA 0.10.3，开源游戏 Javreak-Out，可进入关卡、键盘操作） | 完成 | T06、T07、M01 |
| 固定 | 独立背景音乐（SimpleFS 中的 WAV/MP3，Core 2 解码混音，经 virtio-sound 输出） | 完成 | T05、T07、M01 |
| 基础 | 启动、4 级页表、物理页与内核堆分配、GICv2、定时器、PSCI | 完成 | T01 |
| 扩展 E1 | 4 核 SMP 抢占调度、绑核、自旋锁 / 互斥锁、无锁 SPSC 队列 | 完成 | T02、T07 |
| 扩展 E2 | EL0/EL1 隔离、ELF64 加载、29 个系统调用、用户程序故障隔离 | 完成 | T03 |
| 扩展 E3 | SimpleFS 持久化文件系统、GBA 即时存档 | 完成 | T04、T06 |
| 扩展 E4 | 优先级继承互斥锁（PIP）与实时调度剖析器 | 完成 | T09 |
| 扩展 E5 | `mmap` 按需分页、写时复制 `fork`/`waitpid` | 完成 | T10 |
| 扩展 E6 | 半虚拟化 GPU 调度器（PV-GPU）+ 浏览器 WebGL2 渲染 Live2D 角色 | 完成 | T11、M02 |
| 扩展 E7 | RanaPet 蓝牙协议栈、动作语音、口型同步 | 完成（2026-12-20 真猫实测，见 M03） | M02、M03、M04 |
| 扩展 E8 | 一键连接：界面按钮（鼠标点击或快捷键）经蓝牙连接真猫或手机；`ranalink.0` 控制协议与宿主机蓝牙代理；手机配套 App | 完成（2026-12-20 真猫与手机实测，见 M03、M04） | M03、M04 |
| 界面 | 800×600 HUD 合成器、启动器、EL0 shell | 完成 | M01 |

自动测试共 10 项（T01–T07、T09–T11），最近一次全量运行 **10/10 全部通过**，且 T10 4 路并行 60 次压力循环 **60/60 全部通过**；`scripts/package.sh` 会在临时目录中从压缩包重新构建并跑完全部自动测试。原 T08、T12 依赖宿主机模拟的虚拟小猫，为了只保留真实硬件链路已经移除；蓝牙通信改由真猫（M03）和手机（M04）手动验证。完整记录见 [`tests/README.md`](tests/README.md)，原始输出见 [`tests/test_results.md`](tests/test_results.md)。

### 1.3 未完成项与已知限制

- **帧率**：QEMU 使用纯软件翻译（TCG），GBA 在开发机上约 25–50 FPS，达不到实机的 60 FPS，数值随宿主机性能变化。
- **显示后端**：开发容器里的 QEMU 没有编入 GTK/SDL 与 PulseAudio，所以开发与自动测试使用无界面模式和 Web GUI。原生窗口（GTK + PulseAudio）已在 Ubuntu 24.04（WSLg，apt 自带 QEMU 8.2.2）上验证画面、按键和声音。Web GUI 的画面刷新目标为 30 FPS。
- **Live2D 需要宿主机浏览器渲染**：Cubism 5 运行时依赖 WebGL2/WASM，无法放进裸机内核。Web GUI 中由网页渲染；原生窗口中由宿主机后台的无头 Chrome/Chromium 渲染，再把画面写回客体内存，由内核合成进窗口（§4.6）。已在 Ubuntu 24.04 上用无头 Chromium 161（SwiftShader 软件 WebGL2）以及 NVIDIA WebGL2 硬件加速下验证，动作切换正常。找不到浏览器或 WebGL2 不可用时，PV-GPU 由内核软件后端完成作业，角色区域只显示“等待渲染器”提示，其余功能不受影响。
- **原 T10 偶发 panic（已根因定位并修复，见 §6.5）**：早期 4 路并行压力运行时偶现 EL1 异常（`far=0xffff000060000000, lr=0`）。经审计定位为 `trap.c` 处理 EL0 `SVC #0` 后未在返回 `RESTORE_CONTEXT` 前关中断的竞态窗口；已在 `trap.c` 返回前补加 `irq_disable()` 并在 `vectors.S` `RESTORE_CONTEXT` 入口加固 `msr daifset, #2`，修复后 T10 4 路并行 60/60 压力测试零异常通过。
- **GBA 运行在内核线程**：mGBA 在 EL1 执行，换来了性能和更简单的移植，代价是没有地址空间隔离（见 §2.4）。
- **SimpleFS**：扁平命名空间，最多 128 个文件，每个文件最多 16 个连续区段；没有目录树和日志，断电一致性只靠每次写入后执行 `FLUSH`。
- **背景音乐整首解码到内存**：48 kHz 立体声约占 188 KB/s，不适合很长的曲目。
- **游戏兼容性**：只系统测试过 Javreak-Out，其他商业 ROM 未验证。
- **互斥锁公平性**：为避免“锁护航”，同优先级的等待者不再按 FIFO 拿锁（见 §6.1），理论上可能出现短时间不公平。
- **蓝牙协议没有自动测试**：移除虚拟小猫后，AI-CRC8 应答、坏 CRC 恢复、降级等协议行为只能在真猫上手动验证；手机（M04）只能验证发送方向的字节与无线链路，不会回 ACK。
- **真机蓝牙**：需要蓝牙适配器，以及开机在范围内的小猫或运行配套 App 的手机。WSL2 没有蓝牙，代理经 WSL 互操作直接运行 Windows 侧的 Python + bleak。真猫只在一台设备（广播名 `XLCX-374106`）上验证过，它的 GATT 布局与 JDY-23 默认布局不同，代理已按特征属性适配，其他模块未测。
- **手机配套 App**：只有 Android 版，只在一台手机上实测过。第一版 App 一收到写入就断开，换成带诊断日志、并在写入应答中带回数据的版本后恢复正常，但没有单独复现确认是哪一项改动起了作用（§6.6）。

---

## 2. 系统设计与实现

### 2.1 总体结构

![RanaOS 4 核 SMP 与半虚拟化架构图](docs/images/04_architecture.svg)

```mermaid
flowchart TB
    subgraph EL0 ["EL0 用户态（Core 3，独立 TTBR0）"]
        Shell["shell.elf"]
        Petctl["petctl.elf"]
        TApps["test_syscall / test_isolation / test_vm / test_gpu"]
    end
    subgraph EL1 ["EL1 内核（高半核 0xFFFF0000_4010_0000）"]
        Sys["系统调用 & ELF 加载"]
        MM["PMM / VMM / VMA·COW / KHeap"]
        Sched["4 核调度器 + 自旋锁 / PIP 互斥锁"]
        FS["SimpleFS"]
        UI["Core 0：HUD 合成 + 输入路由"]
        GBA["Core 1：mGBA 主循环"]
        AUD["Core 2：BGM / SFX 解码 + 48 kHz 混音"]
        PVG["PV-GPU 调度器"]
        PET["RanaPet 协议栈"]
    end
    subgraph DEV ["VirtIO 1.0 MMIO 设备"]
        BLK["blk"]
        GPU["gpu"]
        IN["keyboard / tablet"]
        SND["sound"]
        SER["serial（ranapet.0 / ranalink.0）"]
    end
    subgraph HOST ["宿主机"]
        Disk["disk.img"]
        View["GTK/SDL 窗口 或 Web GUI"]
        Cat["蓝牙代理 → RanaPet / 手机 App"]
    end
    EL0 -->|SVC #0| Sys
    Sys --> FS & AUD & GBA & PET & PVG
    GBA -->|帧缓冲| UI
    GBA -->|PCM（SPSC）| AUD
    UI -->|渲染作业| PVG
    FS --> BLK --> Disk
    UI --> GPU --> View
    PVG -.->|共享内存命令环| View
    IN --> UI & GBA
    AUD --> SND --> View
    PET --> SER --> Cat
```

### 2.2 启动与底层基础设施

RanaOS 自底向上构建了完整的 AArch64 内核基础层，启动与初始化流程如下：

1. **特权级切换与高半核引导（`boot.S`）**：从 EL2 降到 EL1，开启 `CPACR_EL1.FPEN` 使能 FP/NEON（为后续 mGBA 与音频浮点/向量指令铺路）；构造早期恒等映射与高半核映射页表（同时装载 `TTBR0_EL1` 与 `TTBR1_EL1`），开启 MMU 与指令/数据缓存后跳转至高半核 `kernel_main`。
2. **核心子系统初始化与多核拉起（`main.c`）**：Core 0 初始化 PL011 串口，解析设备树（FDT）启动参数，依次初始化物理页分配器（PMM）、4 级虚拟内存映射（VMM）、内核堆（KHeap）、GICv2 中断控制器、ARM 通用物理定时器与 4 核调度器，随后通过 PSCI `CPU_ON_64` 拉起 Core 1–3 并使各核切入高半核虚拟地址空间。
3. **统一 VirtIO 驱动与持久化挂载**：扫描 32 个 VirtIO MMIO 槽位，按设备 ID 绑定 blk、gpu、input、sound、serial 五类驱动，并挂载 SimpleFS。
4. **绑核任务与用户态启动**：创建固定亲和性的内核常驻线程（Core 0 HUD 合成器与 PV-GPU 调度器、Core 1 GBA 主循环、Core 2 音频混音器），最后从 SimpleFS 加载 `/bin/shell.elf` 到 Core 3 的 EL0 地址空间运行；若启动参数含 `test=Txx`，则执行对应内核自测例程后经 PSCI 关机。

在底层机制设计上，有三个直接服务于上层多媒体与多进程负载的关键细节：

- **48 位高半核 4 级页表与隔离布局**：内核线性映射与代码段位于 `TTBR1_EL1`（`0xFFFF0000_0000_0000` 起），每个 EL0 进程持有独立的 `TTBR0_EL1` 页表根；页表项严格区分 `AP`、`UXN`/`PXN` 与普通内存/设备内存属性（`MAIR_EL1`）。
- **800 字节全量上下文帧（`vectors.S`）**：异常入口 `SAVE_CONTEXT` 除保存 `x0–x30`、`SP_EL0`、`ELR_EL1`、`SPSR_EL1` 外，完整保存 `FPCR`/`FPSR` 与全部 32 个 128 位 NEON 寄存器 `q0–q31`。由于 mGBA 模拟器与 MP3 解码/混音器都在高频率使用浮点与 SIMD 寄存器，若仅保存通用寄存器，抢占调度或系统调用会直接破坏游戏与音频状态。
- **双路径内核堆分配器（`kheap.c`）**：针对小对象与大块多媒体缓冲（如 GBA ROM、397 KB 即时存档、整首解码后的 PCM 缓冲）并存的分配特征，以 32 KB 为阈值分流：≤ 32 KB 走带合并机制的空闲链表堆，> 32 KB 直接向 PMM 申请连续物理页并附带页头元数据，实现大内存 $O(1)$ 释放且不污染小对象堆碎片。

### 2.3 四核分工

| 核 | 任务（优先级，数字越小越高） | 设计动机 |
|----|------------------------------|----------|
| Core 0 | HUD 合成（2）、PV-GPU 调度（1）、键盘/鼠标路由、RanaPet 通信 | 将交互渲染与慢速外设 I/O 隔离，避免被模拟器抢占 |
| Core 1 | mGBA 主循环（1） | 模拟器独占一个 QEMU vCPU 线程，获得最稳定的帧周期与吞吐 |
| Core 2 | 音频混音（1） | 与游戏真正并行执行，游戏帧率波动不传导至实时音频流 |
| Core 3 | EL0 用户进程、测试程序 | 用户态计算、缺页或异常终止完全不影响实时核心 |

QEMU 在 `-smp 4` 下启用多线程 TCG（MTTCG），每个 vCPU 对应一个独立的宿主机线程，因此固定亲和性绑核在虚拟化环境下同样能获得真实的并发隔离收益。

### 2.4 关键架构取舍

- **统一的 VirtIO 1.0 Modern MMIO 传输层。** 强制 `virtio-mmio.force-legacy=false` 后，5 类设备共用同一套设备发现、特性协商和 split virtqueue 实现（`virtio_mmio.c`，约 220 行），将“传输机制”与“设备协议”清晰解耦，各设备驱动只需聚焦自身命令队列语义。
- **mGBA 放在内核线程而非 EL0。** 移植到 EL0 需要完整的用户态 libc、`mmap` 大块内存和更多系统调用，开销与移植复杂度均显著增加。当前通过极薄的 freestanding 适配层（`libc_shim.c`）将核心逻辑零修改地编入内核，以放弃模拟器地址空间隔离为代价换取执行效率与帧率稳定性；EL0 特权隔离与故障容错由 `shell`、`petctl` 及专门的测试程序（T03/T10/T11）严格验证。
- **自研 SimpleFS 而非移植 FAT。** 需求明确限定在“存放 ROM、音乐、存档、日志并跨重启持久化”，自研带超级块 CRC32 与连续区段（extent）表的轻量格式便于做到端到端白盒验证（包括损坏镜像挂载拒绝与断电刷新）。
- **单把全局调度锁（`g_sched_lock`）。** 所有任务状态、等待队列与互斥锁元数据均受同一把自旋锁保护，在 4 核规模下彻底消除锁序死锁与复杂的跨核迁移竞态；代价是多核扩展性上限较低，且需配合 TTAS 自旋锁避免宿主机抢占放大锁等待（见 §6.3）。
- **双显示前端复用同一内核驱动栈。** 原生 GTK/SDL 窗口直接显示 `virtio-gpu` 扫描输出；Web GUI 则作为 QEMU 的另一种前端（宿主机脚本通过共享内存读取客体帧缓冲、经 QMP 注入按键、将 `virtio-sound` PCM 推流到浏览器），两条路径经过内核中完全相同的驱动代码。Live2D 在 Web GUI 中由浏览器直接渲染，在原生窗口中则通过无头浏览器回写客体内存合成（§4.6）。

### 2.5 自研代码与第三方组件

| 部分 | 来源 | 位置 |
|------|------|------|
| 启动、异常、页表、PMM/VMM/KHeap、调度与同步、进程与系统调用、5 个 VirtIO 驱动、SimpleFS、混音器、HUD、PV-GPU、RanaPet 协议栈与连接管理、EL0 程序、测试、全部脚本、手机配套 App | 自研 | `src/`、`tests/`、`scripts/`、`tools/` |
| GBA 模拟核心 | mGBA 0.10.3（裁剪） | `third_party/mgba/` |
| MP3 解码 | dr_mp3 0.7.5 | `third_party/dr_mp3/` |
| Live2D 运行时 | Cubism 5 Core + vega-cubism-web | `third_party/live2d/` |
| 游戏、音乐、语音、Live2D 模型 | 见 §7.2 | `resources/` |

---

## 3. 固定功能

### 3.1 GBA 模拟器接入

- **裁剪与编译**：从 mGBA 0.10.3 中只保留 ARM7TDMI CPU、GBA 内存/DMA/定时器、软件 PPU、APU 和内置 HLE BIOS，用 `-DMINIMAL_CORE=2 -DDISABLE_THREADING=1 -DM_CORE_GBA=1` 编译。缺少的 C 库函数（`malloc`、`memcpy`、`gettimeofday`、匿名内存映射等）由 `src/kernel/lib/libc_shim.c` 和 `third_party/mgba/shim_inc/` 提供，模拟逻辑没有改动。HLE BIOS 让系统不需要专有 BIOS 文件。
- **加载与主循环**（`src/apps/gba/gba_host.c`）：从 SimpleFS 读取 `/roms/game.gba`，在 Core 1 上逐帧运行。每帧结束后按 16.7 ms 的帧周期睡眠补足，保持接近 60 Hz 的节奏；宿主机太慢时则全速运行。
- **显示**：每帧把 240×160 的 ABGR 画面转成 XRGB8888，写入受自旋锁保护的共享缓冲；Core 0 的合成器把它放大 2 倍（480×320）绘制到 800×600 帧缓冲中，旁边是系统状态面板，再通过 virtio-gpu 的 `TRANSFER_TO_HOST_2D` + `RESOURCE_FLUSH` 刷新到屏幕。
- **输入**：virtio-input 驱动把键盘事件写入按键状态表，GBA 每帧读取状态并映射成 GBA 按键（方向、A/B、L/R、Start/Select）。HUD 合成器从同一个事件流中取出系统快捷键（音乐控制、存档、切换界面）。
- **存档**：`F5`/`F6` 调用 `mCoreSaveState`/`mCoreLoadState`，把约 397 KB 的完整模拟器状态写入或读出 `/saves/slot1.state`。

### 3.2 后台音乐

- **曲库**：启动时扫描 SimpleFS `/music/` 下的 `.wav` 和 `.mp3`，整首解码（MP3 用 dr_mp3）并线性重采样为 48 kHz 立体声 S16LE。
- **混音**（`src/kernel/audio/mixer.c`，Core 2）：每个周期 1024 帧（约 21.3 ms），按顺序叠加三路：背景音乐（带音量和静音）、GBA 游戏音效（32 768 Hz，经无锁 SPSC 队列从 Core 1 送来，重采样到 48 kHz）、动作语音（§4.7）。叠加后做饱和截断。
- **输出**（`virtio_snd.c`）：完成 `PCM_SET_PARAMS → PREPARE → START` 握手后，维护 8 个异步发送槽，混音器提前填好后续周期，宿主机音频回调偶尔抖动也不会断音。每个周期的实际耗时会记入剖析器，超过 35 ms 记为一次超时。
- **控制**：`P` 播放/暂停、`N` 切歌、`[`/`]` 调音量、`M` 静音；shell 中也可用 `bgm` 命令控制。

这段音乐由内核自己从磁盘读取、解码、混音、输出，与游戏自带的音效相互独立，也不依赖宿主机播放器。

### 3.3 两者如何同时工作

GBA 与音乐分别跑在 Core 1 和 Core 2 的独立 vCPU 线程上，各自有自己的数据和节拍。核间只有两条单向数据流：画面通过加锁的共享缓冲（只在拷贝一帧时持锁），游戏音效通过无锁 SPSC 环形队列，不存在互相等待的情况。音频线程优先级为 1，即使同核上有其他任务也会先被调度。

### 3.4 实机运行画面与测试

| 启动器界面（Core 0 原生 800×600 合成） | GBA 游玩 + 独立 BGM + 4 核实时 HUD 并发画面 |
| :---: | :---: |
| ![RanaOS 启动器实机画面](docs/images/01_launcher.png) | ![GBA 与独立 BGM 并发运行实机画面](docs/images/02_gba_bgm_hud.png) |

| 测试 | 验证内容 | 最近一次实测结果 |
|------|----------|------------------|
| T05 | 曲库、播放控制、非法参数；录下 WAV 分析波形 | 4 首曲目；WAV 48 kHz 双声道，峰值 18128，非静音 86.5% |
| T06 | 游戏非黑屏、按键使画面变化、存读档 | 非黑像素 2906，按键前后帧哈希变化，397 KB 存读档成功 |
| T07 | **游戏 + 音乐 + HUD 同时运行**，期间持续按键 | GBA 54 帧（29 FPS）、GPU 刷新 31 次、音频 84 992 帧，108/108 周期非静音，WAV 非静音 96.7% |
| M01 | 真实画面、键盘、扬声器下手动操作 | 正常，见演示视频 |

---

## 4. 扩展功能

### 4.1 E1：4 核 SMP 调度与同步原语

- **做什么**：4 核抢占式调度器，支持优先级、时间片轮转和 CPU 亲和性掩码；提供中断安全的自旋锁（TTAS，原因见 §6.3）、可阻塞的互斥锁和无锁 SPSC 队列。
- **为什么需要**：固定功能的并发方案（§3.3）就建立在绑核和无锁通信之上。
- **怎么做**：Core 0 通过 PSCI `CPU_ON` 拉起其余核，每核有自己的 idle 任务和 100 Hz 定时器中断。调度时在全局任务表中选出允许在本核运行、优先级最高的就绪任务，同优先级轮转。任务被唤醒时，若目标核不是当前核，就发送 SGI（核间中断）让目标核重新调度。
- **效果与测试**：T02 在 4 核上并发累加 200 000 次（自旋锁）和 20 000 次（互斥锁），结果全部正确，且每个任务都运行在指定的核上。
- **使用**：shell `ps` 查看各核任务与负载。

### 4.2 E2：用户态隔离、ELF 加载与系统调用

- **做什么**：用户程序以 EL0 运行在各自的地址空间中，通过 `SVC #0` 调用 29 个系统调用（进程、文件、音频、GBA、宠物、GPU、内存、统计）；程序崩溃只影响自己。
- **为什么需要**：没有隔离，任何一个用户程序的错误访问都能破坏内核或游戏。
- **怎么做**：ELF64 加载器把 `PT_LOAD` 段映射进进程私有的 `TTBR0_EL1` 页表，并分配 64 KB 不可执行的用户栈；内核页不对 EL0 开放。系统调用在访问用户缓冲区前，通过 `vmm_ensure_user_buf` 逐页校验地址范围与读写权限，并按需触发缺页或 COW 解析（§4.5），非法指针统一返回 `E_FAULT`。EL0 触发的 Data Abort 由 `trap.c` 捕获：落在合法 VMA 内则交由缺页处理，否则以 `-11` 精确终止该进程并回收其页表、VMA 与 PV-GPU 上下文。
- **效果与测试**：T03 中越权写内核地址的进程被精确终止（`far=0xffff000040100000`），之后新进程照常运行；坏指针、未知系统调用号、缺失的 ELF 都返回正确错误码。
- **使用**：串口 shell 本身就是 EL0 程序。

### 4.3 E3：SimpleFS 持久化文件系统与即时存档

- **做什么**：基于 virtio-blk 的块文件系统，存放程序、ROM、音乐、语音、存档和日志，跨重启保留。
- **怎么做**：4 KB 块；Block 0 是超级块（魔数 `0x53464E52` + CRC32），Block 1 是分配位图，Block 2–9 存放 128 个 inode（每个最多 16 个连续区段），其后为数据区。挂载时校验魔数和 CRC，失败则拒绝挂载而不是 panic。路径必须以 `/` 开头。每次写入后发送 `VIRTIO_BLK_T_FLUSH`。镜像由 `scripts/mkfs.py` 在构建时生成。
- **效果与测试**：T04 用 3 次独立启动验证读写删除、重启后数据一致（8 KB 逐字节比较）、三类错误码、坏超级块拒绝挂载；T06 验证 397 KB 存档的写入和恢复。
- **使用**：`ls`、`cat`、`rm`；游戏中 `F5`/`F6`。

### 4.4 E4：优先级继承互斥锁与实时剖析器

- **问题**：音频和交互任务优先级高，但它们可能需要和低优先级任务共用一把锁。若低优先级任务 L 持锁时被中优先级任务 M 抢占，高优先级任务 H 就要等 M 跑完，这就是优先级反转。最初的自旋锁无法解决这个问题，忙等还会浪费 CPU。
- **怎么做**（`src/kernel/sched/sched.c`）：
  - **原子阻塞**：加锁失败的任务在持有调度锁的情况下进入等待队列并切换出去，“检查锁状态”和“睡眠”之间没有窗口，不会丢失唤醒。
  - **传递式优先级继承**：H 阻塞时沿“锁的持有者 → 持有者正在等的锁 → 它的持有者”链最多上溯 8 层，把持有者的有效优先级提到 H 的水平，必要时发 IPI 让持有者所在的核立即重新调度。释放锁时，根据自己仍持有的锁重新计算有效优先级，嵌套持锁时能准确恢复。
  - **交接策略**：释放时若等待者优先级**严格高于**释放者，直接把锁交给它，保证 H 的等待时间有上界；同优先级的等待者只被唤醒，重新参与竞争。这一点是在排查 T02 时改进的（§6.1）。
  - **剖析器**：记录每核上下文切换次数、唤醒到上核的平均/最大延迟、PIP 提升次数，以及音频周期数、最长周期和超时次数，通过 `SYS_PERF_INFO` 提供给 shell 的 `perf` 命令。
- **效果与测试**：T09 在 Core 3 上构造 L/M/H 三任务场景并做 A/B 对比。关闭 PIP 时 H 等待 213 ms，开启后为 8 ms；L 的优先级 5 → 1 → 5。修复测试后重复 10 次：关闭 PIP 182–237 ms，开启 0–30 ms。

### 4.5 E5：按需分页与写时复制 `fork`

- **问题**：如果 `mmap` 时立即分配所有物理页、`fork` 时复制整个地址空间，大块稀疏映射和创建进程都会浪费大量内存与时间。
- **怎么做**：
  - 物理页增加 16 位引用计数，计数归零才真正释放。
  - 每个进程最多 16 个 VMA。`SYS_MMAP` 只登记区间，不分配物理页；第一次访问触发缺页，缺页处理确认地址落在合法 VMA 内后再分配清零页。
  - `SYS_FORK` 复制页表结构、共享所有用户页并增加引用计数，同时把双方的可写页改为只读并打上软件位 `PTE_COW`（bit 55）。写入时触发缺页：引用数大于 1 就复制一页；等于 1 说明已无人共享，直接恢复可写，不再复制。
  - 系统调用访问用户缓冲区前，会先完成按需分页或 COW 拆分，所以把还没访问过的 `mmap` 缓冲区传给 `read` 也能正常工作。
- **效果与测试**：T10 中 4 MB 映射只访问 4 页，只产生 4 次缺页，省下 1020 页；`fork` 后共享 26 页，写入时发生 5 次 COW 复制和 2 次就地恢复；所有进程退出后空闲页数与开始时完全一致。

### 4.6 E6：半虚拟化 GPU 调度器（PV-GPU）与 Live2D

- **问题**：QEMU `virt` 平台没有 3D GPU，virtio-gpu 只提供 2D 帧缓冲。我想让屏幕上的 Live2D 角色随机器猫动作表演，但 Live2D Cubism 5 运行时只能在 WebGL2/WASM 环境中运行，无法放进裸机内核。如果干脆让浏览器自己播放动画，图形工作就完全绕开了内核，也就谈不上调度。
- **思路**：借鉴半虚拟化的做法，客体内核负责**调度**图形作业，宿主机负责**执行**。内核与执行后端之间只通过一块共享内存交换命令和完成通知，与 virtio-gpu、virgl 等真实虚拟化图形栈的分工相同。这样，调度器可以在没有 GPU 的环境中被完整测试；接上浏览器后，同一套作业又能驱动真实的 WebGL2 渲染。
- **怎么做**：
  - **内核侧**（`src/kernel/drivers/gpu_sched.c`）：8416 字节的共享内存命令环与完成环（末尾 48 字节为原生窗口用的渲染目标描述）；最多 16 个上下文，每个属于一个进程，带优先级（0–7）和在途作业配额；调度策略可在 FIFO 与“优先级 + 老化防饥饿”之间切换；提供 4 个系统调用（创建上下文、提交、等待 fence、控制/统计）；进程退出时自动回收其上下文。没有后端注册时，由内核软件后端完成作业（`Kernel-SW-Fallback`）。
  - **宿主机侧**（`scripts/ranaos_web_gui.py`、`scripts/rana_live2d.js`）：网页离线加载 Cubism 5 Core（优先 WASM，失败时退回 JS）和模型 `003_casual_winter_01_outer`。动画不自己循环播放（`frameControl: "manual"`），而是**每完成一个内核提交的渲染作业才前进一帧**。作业中带有动作编号、动作触发序号和来自 Core 2 的口型幅度，分别用于切换 motion 和驱动 `ParamMouthOpenY`。
  - **原生窗口的画面回传**（`scripts/pvgpu_host.py`）：Web GUI 里 Live2D 画布直接叠在网页上；原生 GTK/SDL 窗口只显示 virtio-gpu 帧缓冲，所以必须把渲染结果送回客体。内核在命令环末尾追加一块渲染目标描述（480×320 XRGB 缓冲的物理地址、`rt_seq`/`rt_ack_seq`），原有字段偏移不变。`run_qemu.sh` 用 `memory-backend-file,share=on` 启动 QEMU，后台的 `pvgpu_host.py` 映射客体内存，按 4 KB 步长扫描魔数找到命令环，再启动无头 Chrome/Chromium 运行同一个 `rana_live2d.js`。每完成一个渲染作业，网页把背景与 Live2D 合成、转成 BGRX 后经 WebSocket 发回；宿主机仅在 `rt_ack_seq == rt_seq` 时写入缓冲并递增 `rt_seq`。合成器发现新帧后拷进角色区域、只刷新这块区域，再置 `rt_ack_seq`。这种单缓冲握手保证内核不会读到写了一半的帧；内核来不及消费时宿主机只保留最新一帧。角色区域只显示 Live2D：最近一帧一直保留到下一帧到达，只有刚进入界面、第一帧到达之前显示“等待渲染器”提示。早期版本在新帧中断 500 ms 后改画内核的像素小猫作为退路，但原生窗口中 SwiftShader 偶尔出现长帧，两者交替闪烁，所以删掉了这条退路。HUD 中的 `L2D=…fps` 显示实际扫描出的帧率。
- **为什么不在内核里“直接”调度 GPU**：既没有可编程的 3D 硬件可供调度，在内核里用 CPU 软件实现 Cubism 网格变形和着色也不现实。PV-GPU 让内核负责有意义的部分：隔离、配额、优先级和回收，并且能独立测试。
- **效果与测试**：T11 在无 GPU 环境下验证坏参数、配额（第 3 个作业返回 `E_AGAIN`）、跨进程抢占和自动回收。低优先级进程持续提交重负载时，高优先级帧的平均等待在 FIFO 下为 134 ms，在优先级策略下为 6.9 ms（多次运行分别为 70–153 ms 和 3–10 ms）。M02 在浏览器中验证 Live2D 动作、语音和口型同步。原生窗口回传链路先在开发容器中用 `pvgpu_host.py --renderer fake`（宿主机生成合成画面）验证，再在 Ubuntu 24.04 上用无头 Chromium 161 验证：WebGL2 由 SwiftShader 提供，内核稳定扫描出 23–24 帧/秒、0 丢帧（与合成器 33 ms 的作业节拍和 16 ms 循环粒度相符），`G`/`E` 等按键切换到对应动作。调试中发现 Chrome 会把 600 KB 的二进制消息拆成多个 WebSocket 续帧，宿主机因此改为按消息重组，并校验帧长度。
- **使用**：`./scripts/run_qemu.sh`（原生窗口，默认 `--live2d auto`）或 `./scripts/run_qemu.sh --web`，按 `2` 进入角色界面；`gpuinfo` 查看状态，`gpustress on` + `gpupolicy fifo|prio` 可现场对比两种策略。

![PV-GPU 驱动 WebGL2 Cubism 5 Live2D 角色与 RanaPet 联动实机效果](docs/images/03_live2d_pvgpu.png)
*图：RanaOS 角色界面实机截图——左侧由 PV-GPU 共享环驱动硬件 WebGL2（NVIDIA ANGLE）渲染 Live2D 要乐奈角色并响应 `G` 打招呼动作与口型同步，右侧为 Core 0 绘制的动作快捷键、BGM 状态与 RanaPet 蓝牙链路状态面板。*

### 4.7 E7：RanaPet 蓝牙协议栈、动作语音与口型同步

- **做什么**：内核直接控制真实的 RanaPet 机器猫（STM32 + JDY-23 BLE），并把每个动作同步到 Live2D 角色和语音上。
- **为什么**：把操作系统接到真实硬件上，需要处理不可靠链路（丢包、乱码、模块突发数据）这样的实际问题。
- **怎么做**：
  - **传输**：`virtio_serial.c` 实现多端口控制协议（`DEVICE_READY`/`PORT_READY`/`PORT_OPEN`），把名为 `ranapet.0` 的端口映射到宿主机 TCP 端口。宿主机侧只做字节转发（Python `bleak` 或浏览器 Web Bluetooth），协议全部在内核里。
  - **两种协议**（`ranapet.c`）：优先使用与固件 `ai_protocol.c` 兼容的二进制帧 `AA 55 | SEQ | CMD | LEN | PAYLOAD | CRC8`，带序号、应答和 CRC-8 校验，校验失败就丢弃并重新同步；如果小猫不回应，自动降级为 JDY-23 单字节命令，并保证相邻两次发送间隔 ≥ 50 ms（固件的突发静默窗口是 25 ms），防止舵机误动作。
  - **联动**：界面快捷键通过合成器触发完整三路联动——向 PV-GPU 提交 Live2D 动作、让 Core 2 播放对应语音（期间 BGM 自动暂停并保留播放位置，语音结束后从原处继续；实时幅度包络 0–1000 随 PV-GPU 作业驱动 Live2D 嘴型），并调用底层 `ranapet_exec_action` 下发蓝牙指令及追加 `/logs/pet.log`；串口 `shell`（`pet` 命令）与 `petctl` 通过 `SYS_PET_CMD` 共用同一底层 `ranapet_exec_action` 协议栈与日志入口（直接控制真猫并记录日志）。由于 Live2D 角色无位移动作，舍弃了原固件的前进/后退指令，统一为以下 4 个动作：

| 动作 | 按键 | 蓝牙单字节 | Live2D 动作 / 表情 | 语音 |
|------|------|-----------|--------------------|------|
| 站立（默认） | `X` / `F4` | `0x31` | `mtn_kime01_C` / `exp_kime01` | `/sfx/stand.mp3` |
| 打招呼 | `G` / `Space` / `F1` | `0x43` | `mtn_bye01_C` / `exp_smile01` | `/sfx/greet.mp3` |
| 趴下 | `D` / `S` / `F2` | `0x32` | `mtn_angry01_C` / `exp_angry01` | `/sfx/liedown.mp3` |
| 吃抹茶糖 | `E` / `W` / `F3` | `0x40` | `mtn_smile02_C` / `exp_smile02` | `/sfx/matcha.mp3` |

- **一键连接**：
  - **界面与输入**：角色界面右下角的 RANAPET LINK 面板有 REAL CAT、PHONE 两个按钮，可以用鼠标点击，也可以按 `B`/`H`。鼠标来自 `virtio-tablet-device`：驱动读取设备配置中的 `EV_BITS` 判断它是绝对坐标设备，把 0–32767 映射到 800×600，只把左键按下当作一次点击。
  - **控制通道**：`virtio_serial.c` 支持多端口，按端口名绑定角色：`ranapet.0` 传协议字节，`ranalink.0` 传连接控制，并用 `PORT_OPEN` 跟踪宿主机一侧是否在线。控制通道是文本行协议：客体发 `HELLO`、`CONNECT <ble|phone>`、`DISCONNECT`，代理回报 `AGENT <名称> transports=...` 和 `STATE <传输> <IDLE|SCANNING|CONNECTING|CONNECTED|ERROR> <详情>`。连接管理在 `ranalink.c` 中，界面按钮、shell 的 `link` 命令和系统调用共用这一入口。
  - **宿主机代理**（`scripts/ranapet_link_agent.py`）：只负责蓝牙收发，用 bleak 扫描、连接，并在 `ranapet.0` 与蓝牙特征之间转发字节；协议仍全部在内核中实现。`run_qemu.sh` 自动启动它：原生 Linux 用本机 Python；WSL2 没有蓝牙，就经 WSL 互操作直接运行 Windows 上的 `python.exe`，由 Windows 蓝牙栈通信，工作目录留在 WSL 内，不依赖任何 Windows 盘。
  - **重新探测**：连接状态变化时，内核重置 AI-CRC8 探测结果，避免沿用上一个设备的判断。
- **BLE 特征选择**：代理不假设固定 UUID。对小猫，在 FFE0 服务中按属性选取写入特征（优先 FFE1）和 notify 特征（优先 FFE1，否则 FFE2）；对手机，优先使用 Nordic UART Service（`6E400001`）。是否使用有应答写入，跟随特征属性决定。
- **手机配套 App**（`tools/ranapet_phone_app/`，Android，约 17 KB）：
  - **为什么需要**：没有小猫时，单看电脑终端只能知道“发出去了”，看不到对端“收到了什么”，不能说明蓝牙通信真正有效。通用调试工具 nRF Connect 可以开 GATT Server，但不显示收到的写入内容，所以我自己写了一个接收端。
  - **怎么做**：App 用 Android 原生 API 开启 GATT Server，提供 Nordic UART Service（RX `6E400002` 可写，TX `6E400003` 可 notify），并发起可连接广播：广播数据中带 128 位服务 UUID，设备名放在扫描响应里，避免超出 31 字节的广播长度。每收到一次写入，App 显示原始十六进制字节，并独立按协议解码：AI-CRC8 帧重新计算 CRC-8，显示动作、序号与 `CRC OK/ERR`；单字节显示动作名；断开时显示原因码。App 不回应答，因此内核在 250 ms 后降级为单字节，手机上能同时看到探测帧和降级后的字节。
  - **构建**：不依赖 Android Studio 和 Gradle。`setup_toolchain.sh` 下载 OpenJDK 17、`android.jar`（API 34）、aapt2、D8、apksig（国内可用的 Maven 镜像），`build.sh` 依次完成清单链接、编译、转 dex、打包和 v1/v2/v3 签名。签名密钥固定保存在仓库中，重新构建的版本可以覆盖安装。
- **效果与测试**：M03 在真猫上验证一键连接与动作（2026-12-20，用户确认小猫做出打招呼动作）；M04 用手机配套 App 验证真实蓝牙链路，以及发送方向的字节与 CRC（2026-12-20，用户确认手机显示收到的动作指令）；M02 验证语音解码和口型包络。

---

## 5. 运行与测试方法

### 5.1 环境与资源

- Linux x86_64，安装 `gcc-aarch64-linux-gnu`、`binutils-aarch64-linux-gnu`、`make`、`python3`，以及 `qemu-system-aarch64` ≥ 8.2。
- 原生窗口需要 QEMU 支持 GTK 或 SDL 显示，以及 PulseAudio/PipeWire/ALSA/SDL 之一的音频后端（可用 `qemu-system-aarch64 -display help`、`-audiodev help` 检查）。否则脚本自动改用 Web GUI。
- 资源均已包含在 `resources/` 中；`make` 时打包进 32 MB 磁盘镜像。若要更换游戏或音乐，替换 `resources/roms/game.gba` 或往 `resources/music/` 中放入文件后重新 `make`。

### 5.2 构建与启动

```bash
make -j$(nproc)                       # 内核 build/ranaos.elf、EL0 程序、resources/disk.img
./scripts/run_qemu.sh                 # 演示：原生窗口（Live2D 由后台无头 Chrome 渲染）或 Web GUI（http://127.0.0.1:6080）
./scripts/run_qemu.sh --web           # 强制 Web GUI
./scripts/run_qemu.sh --live2d off    # 原生窗口不启动 Live2D 后端
./scripts/run_qemu.sh --audio-latency 200000   # 宿主机音频缓冲（us），声音断续时调大
./scripts/run_qemu.sh --headless --wav out.wav   # 无界面，把音频录成 WAV
./scripts/run_qemu.sh --link-agent off   # 不启动小猫连接代理（WSL2 会优先用 Windows 侧 bleak）
```

### 5.3 游戏与音乐操作

开机进入启动器，按 `1` 进入游戏。方向键/`WASD` 移动，`Z` 为 A 键，`X` 为 B 键，`Enter` 为 Start；`F5`/`F6` 存档/读档。音乐：`P` 播放/暂停，`N` 下一首，`[`/`]` 音量，`M` 静音。完整按键表与 shell 命令见 [README §4](README.md#4-操作说明)，蓝牙连接步骤见 [README §5](README.md#5-蓝牙连接真猫或手机)。

### 5.4 测试

```bash
python3 scripts/run_tests.py              # 全部自动测试（T01–T07、T09–T11）
python3 scripts/run_tests.py --case T07   # 单项
./scripts/package.sh <学号> <姓名>         # 打包，并在临时目录中解压、重新构建、跑全部自动测试
```

![RanaOS 关键内核机制定量基准对比图（T09 PIP / T11 PV-GPU / T10 Demand Paging & COW）](docs/images/05_benchmarks.svg)

| 编号 | 目的 | 预期 | 实际（最近一次全量运行） |
|------|------|------|--------------------------|
| T01 | 启动、MMU、定时器、内存分配与 OOM | MMU 开启且在高半核；超大申请返回空、不 panic | PASS（0.57 s） |
| T02 | 4 核调度、绑核、锁 | 4 核在线；计数 200000 / 20000 无丢失 | PASS（0.88 s） |
| T03 | EL0 隔离、ELF、系统调用 | 越权进程以 −11 结束，内核存活；坏指针 / 坏调用号被拒 | PASS（1.73 s） |
| T04 | 文件系统、跨重启、坏镜像 | 读写删正确；重启后 8 KB 一致；坏超级块拒绝挂载 | PASS（3 次启动，2.59 s） |
| T05 | 独立 BGM 与混音 | 控制生效；WAV 48 kHz，非静音 > 50% | PASS，非静音 86.5% |
| T06 | GBA 渲染、输入、存档 | 画面持续变化，按键改变画面，存读档成功 | PASS，`save=0 load=0` |
| T07 | 游戏 + 音乐 + HUD 并发 | GBA ≥ 35 帧，GPU ≥ 15 次，音频 ≥ 48 000 帧，WAV 非静音 > 85% | PASS，54 帧 / 31 次 / 84 992 帧 / 96.7% |
| T09 | PIP A/B 对比 | 无 PIP ≥ 150 ms；有 PIP ≤ 65 ms 且 < 1/3；优先级 5→1→5 | PASS，214 ms vs 29 ms（**7.4×** 降延迟） |
| T10 | 按需分页与 COW | 4 MB 只缺页 4 次；COW 写隔离；无页泄漏 | PASS，`free_delta=0`（4 路并行 60/60 通过） |
| T11 | PV-GPU 调度器 | 配额生效；PRIO 等待 < FIFO；上下文自动回收 | PASS，113.8 ms vs 1.00 ms（**113×** 降延迟） |

每个测试的详细步骤、判定条件和完整指标见 [`tests/README.md`](tests/README.md)。手动测试 M01–M04（交互演示、Live2D、真机小猫、手机蓝牙）的步骤也在同一文件中。

---

## 6. 开发中的问题与解决

### 6.1 互斥锁的“锁护航”导致 T02 偶发超时

整理提交版本时，我把每个测试重复运行多次，发现 T02 有约 1/3 的概率超时：互斥锁计数只到 12 000–17 000（满分 20 000），而成功时只需不到 1 s。在测试中打点统计后，结果呈现两种模式：快的那次全程只有约 100 次上下文切换；慢的那次有约 3.7 万次，每次唤醒平均要 0.3–1 ms 才能真正上核。

原因是释放锁时总把锁**直接交给**等待队列里的任务。4 个核上的 worker 争同一把锁，一旦有人排队，每次加锁都变成“阻塞 → 跨核 IPI → 等对方 vCPU 被宿主机调度到”，并且再也回不到无竞争状态。这个过程的快慢取决于宿主机线程调度，所以结果时好时坏。

我先试过“持有者在别的核上运行时短暂自旋”，没有效果：只要还有人排队，交接仍会继续。最后把交接规则改为：只有当等待者优先级严格高于释放者时才直接交接（这是 PIP 有界等待所必需的），同优先级的等待者只被唤醒、重新竞争。修改后 T02 连续 10 次都在 0.6–1.2 s 内通过，T09 的 PIP 行为不变。

### 6.2 T09 依赖 IPI 的到达时间

同样在重复运行中，T09 约 1/3 的概率出现 H 等待 0 ms。L 的临界区只按 20 ms 校准，而 M 和 H 都要靠跨核 IPI 才能开始在 Core 3 上抢占；IPI 一旦晚到 20 ms 以上，L 已经释放了锁，反转场景根本没有形成。改为让 L 一直持锁到 H 真正开始争锁之后再执行临界区，测试就不再依赖 IPI 时序，重复 10 次全部通过。

这两个问题说明：一次“11/11 通过”并不足以证明测试稳定。在模拟器里，任何依赖时序的断言都应该多次重复验证。

### 6.3 原生窗口的“沙沙声”：票据锁与被抢占的 vCPU

在 Ubuntu 24.04 的原生窗口中，背景音乐持续有沙沙声，进入角色界面后更明显；调大宿主机音频缓冲也没有改善，串口没有打印欠载。打点后发现音频线程的 `sched_sleep_ms(2)` 偶尔要睡 100–300 ms，而 virtio-snd 的 8 个发送槽总共只有约 170 ms 的音频。另外，旧代码等槽超过 200 ms 就丢弃当前周期，丢掉的正是听到的“沙沙”。

根因在自旋锁。WSL2/Hyper-V 会把 QEMU 的 vCPU 线程抢占 5–15 ms。票据锁严格先来先服务：轮到的等待者如果正好被宿主机抢占，后面所有核都要陪它一起等；调度锁又是全局的，于是 4 个核一起停顿。把自旋锁改为 TTAS（test-and-test-and-set）后，谁先抢到算谁的，被抢占的 vCPU 不再挡住别人。同时，音频线程等槽时改为一直阻塞等待、不再丢弃周期；日志也分成两类：发送时已经没有在途周期，记为“客体欠载”；等了很久仍有在途周期，说明是宿主机设备没有及时取走数据，记为“设备停顿”。修改后角色界面最长周期间隔为 47–65 ms，欠载 0 次，原生窗口声音正常。TTAS 放弃了票据锁的公平性；内核里长时间竞争的场景都已改用可阻塞、带优先级继承的互斥锁（§4.4），所以这个代价可以接受。

### 6.4 T10 偶发“物理页数不一致”

压力重复 T10 时偶尔出现 `used_pages` 为负。原因是 `proc_spawn_elf` 先让新进程就绪、再释放 ELF 文件缓冲：新进程在别的核上立即运行并统计空闲页，看到的页数取决于这次释放是否已经发生。修改为先释放缓冲、再让进程就绪后，重复 200 次全部通过。

### 6.5 内核安全审计修复：异常返回中断窗口、ISR 忙等与 SPSC 所有权

在代码全量审计阶段又主动排查并修复了四处并发与边界隐患：

1. **EL0 系统调用返回窗口竞态（根治原 T10 偶发 `far=0xffff000060000000` panic）**：`trap.c` 中 `handle_sync_exception` 处理 `SVC #0` 时执行了 `irq_enable()` 允许内核态抢占，但返回 `vectors.S` 的 `RESTORE_CONTEXT` 前未重新屏蔽中断。若定时器 IRQ 恰好落在 `msr elr_el1` 与 `eret` 之间，异常嵌套会覆盖 `ELR_EL1`/`SPSR_EL1`，造成返回路径循环退栈直至触碰 512 MB RAM 上界 `0xFFFF0000_60000000` 并触发 EL1 异常。现已在 `trap.c` 返回前显式调用 `irq_disable()`，并在 `vectors.S` 的 `RESTORE_CONTEXT` 宏入口加入 `msr daifset, #2` 形成双保险（由随后的 `eret` 从 `SPSR_EL1` 原子恢复中断位）。修复后 T10 4 路并行 60 次压力测试 **60/60 全部通过**。
2. **VirtIO-Serial 中断上下文同步忙等**：原 `vser_irq_handler()` 在处理 `VIRTIO_CONSOLE_DEVICE_ADD` 控制消息时直接调用 `vser_send_ctrl() -> virtq_exec_sync()`，在关中断的 ISR 内部自旋等待宿主机回包。现已拆分为顶半部/底半部：ISR 仅置位原子标志 `p->need_open_ack = 1`，由线程上下文的 `virtio_serial_poll_ctrl()`（初始化末尾及 Core 0 主循环调用）完成 `PORT_READY`/`PORT_OPEN` 应答，并补充控制队列收发自旋锁。
3. **音频 SPSC 队列跨核重置所有权违规**：原 `audio_clear_gba_ring()` 由 Core 1（生产者）直接覆写消费端索引 `g_gba_r`，破坏了无锁 SPSC 的单写者不变量。现已改为原子握手（Core 1 写入 `g_gba_reset_target` 并置 `g_gba_reset_pending = 1`，由唯一拥有 `g_gba_r` 写权的 Core 2 在混音周期开始时原子接收并推进 `g_gba_r`），同时清零重采样相位 `g_gba_phase_fp`。
4. **Web GUI 分块读取截断 `ring_pa`**：`scripts/ranaos_web_gui.py` 的 `qemu_stdout_loop` 原先仅在单次 `read1(1024)` 分块内正则匹配 `fb_pa=` / `ring_pa=`，一旦被边界拆分会导致 PV-GPU 共享环地址解析失败并长期停留在软件后端。现改为在累积串口缓冲上配合非十六进制边界前瞻匹配，确保硬件 WebGL2 握手 100% 稳定触发。

### 6.6 其他典型问题

| 现象 | 根因 | 解决 |
|------|------|------|
| `-kernel` 启动时拿不到启动参数 | QEMU 直接加载 ELF 时 `x0` 可能为 0，没有设备树地址 | 为 0 时退回到 RAM 起始处查找，并校验 FDT 魔数 |
| mGBA 调用函数时跳到错误地址（`far=0x38`） | `gba_host.c` 与 mGBA 用了不同的编译宏，`struct mCore` 的函数表布局不一致 | Makefile 中统一宏定义 |
| 驱动挂到了错误的设备上 | 把 MMIO 槽位号当成设备类型 | 一律读取设备 ID（blk=2、serial=3、gpu=16、input=18、sound=25） |
| 串口能写但小猫收不到 | 没有发送 `PORT_OPEN`，QEMU 认为客体未连接，静默丢弃数据 | 实现多端口控制队列握手 |
| 按 `G` 播放语音时内核崩溃 | dr_mp3 的解码状态约 15 KB + 8 KB 临时缓冲放在 16 KB 内核栈上 | 改为堆上分配、分块解码 |
| Web GUI 一直显示像素小猫（软件后端） | 网页早于内核打印 `ring_pa` 就发送握手；Live2D 动作列表懒加载为空；隐藏的 canvas 用了 `display:none`，WebGL2 初始化异常 | 服务端缓存握手、等环就绪后补发；显式列出并预加载动作；改用 `visibility` 隐藏 |
| T07 偶发失败 | Core 0 在 GBA 初始化完成前就开始读取状态 | 增加就绪等待 |
| 一键连接后协议状态沿用旧设备的判断 | AI-CRC8 探测结果是全局状态，切换传输时没有重置 | 连接状态变化时重置探测（`ranapet_transport_changed`） |
| 真猫连接报 `characteristic does not support notify` | 该模块的 UART 分成 FFE1 写入、FFE2 notify，不是 JDY-23 的单特征布局；代码写死 FFE1 | 按特征属性选择写入与 notify 特征 |
| 真猫写入报 `does not support no-response` | 固定使用无响应写入，而该特征只支持有响应写入 | 写入方式跟随特征属性（`write-without-response`） |
| WSL2 下启动代理时流程挂住 | 经 `cmd.exe` 调用 Windows Python 时没有超时，stdin 也未关闭；`cmd.exe` 还要求先切到 Windows 盘作为工作目录 | 探测加 `timeout` 与 `</dev/null`；改为经 WSL 互操作直接运行 `python.exe`，不再经过 `cmd.exe`，也不进入 Windows 盘 |
| 手机 App 连上后，一收到动作指令就断开 | 未单独复现确认。修改前回复写入请求时不带数据，也没有处理 `onExecuteWrite`、`onMtuChanged`，处理数据时的异常也没有捕获 | 回复写入时带回收到的数据，补齐回调并捕获异常，同时记录断开原因码；修改后连接保持正常 |
| 在两个 WSL 发行版之间来回挂载、复制，出现多份新旧不一的副本 | 同步依赖挂载 `\\wsl.localhost\...` 或经 Windows 临时目录中转 | `scripts/sync_from_wsl.sh` 经 `wsl.exe` 直接传 tar 流，目标目录成为源目录的精确副本 |

这些问题大多不是算法错误，而是两端的“约定”没对齐：编译宏、设备 ID、端口状态、共享内存字段含义、栈空间预算。这类问题最好的防线就是自动测试。

---

## 7. 参考资料、第三方组件与 Agent 使用

### 7.1 参考资料

- Arm Architecture Reference Manual for A-profile（异常级别、页表格式、系统寄存器）
- Arm Generic Interrupt Controller Architecture Specification v2；Arm Power State Coordination Interface（PSCI）
- OASIS Virtual I/O Device (VIRTIO) Version 1.2（MMIO 传输、blk/gpu/input/sound/console 设备）
- QEMU 文档：`virt` 平台、`-audiodev`、QMP
- 上海交通大学操作系统课程实验仓库：[SJTU-IPADS/OS-Course-Lab](https://github.com/SJTU-IPADS/OS-Course-Lab)（课程材料与实验骨架；本项目内核为独立实现，未复制 ChCore 源码）
- 课程讲义：[https://sjtu-ipads.github.io/OS-Course-Lab/](https://sjtu-ipads.github.io/OS-Course-Lab/)
- 开源机器猫 RanaPet（STM32 + JDY-23，AI-CRC8 与单字节 BLE 协议）：[https://github.com/bolt2012-china/RanaPet](https://github.com/bolt2012-china/RanaPet)
- Live2D Cubism SDK for Web 文档
- 本仓库自研部分以 MIT 发布，见 [`LICENSE`](LICENSE)、[`NOTICE`](NOTICE)、[`ACKNOWLEDGEMENTS.md`](ACKNOWLEDGEMENTS.md)

### 7.2 第三方组件与资源

| 名称 | 版本 | 许可 | 来源 | 使用范围与修改 |
|------|------|------|------|----------------|
| mGBA | 0.10.3 | MPL-2.0 | https://github.com/mgba-emu/mgba | `third_party/mgba/`。只保留 GBA 核心与 HLE BIOS；新增 `shim_inc/` 与 `include/mgba/flags.h` 以支持 freestanding 编译；模拟逻辑未改 |
| dr_mp3 | 0.7.5 | MIT-0 / 公有领域 | https://github.com/mackron/dr_libs | `third_party/dr_mp3/dr_mp3.h`，未改；调用方改为在堆上分配解码器 |
| Live2D Cubism Core | Cubism 5 | Live2D Proprietary Software License（非商业教学可用） | Live2D Inc.，运行时文件取自 https://haneoka.org | `third_party/live2d/live2dcubismcore.{js,wasm}`，仅在浏览器中离线加载，未修改 |
| vega-cubism-web | — | MIT | https://haneoka.org（`vega-cubism-web-runtime`） | `third_party/live2d/vega-cubism-web-*.mjs`，由 `scripts/rana_live2d.js` 封装为手动步进 |
| Chromium（宿主机工具，不随项目分发） | Chrome for Testing 161，经 playwright 1.66 安装 | BSD-3-Clause（Chromium）/ Apache-2.0（playwright） | https://playwright.dev ，国内经 npmmirror 镜像下载 | 仅作为原生窗口 Live2D 的无头渲染后端，由 `scripts/pvgpu_host.py` 启动；未修改 |
| Live2D 模型 `003_casual_winter_01_outer` | Cubism 5 MOC3 | 版权归原权利方（Bushiroad / Craft Egg 等），仅课程演示 | https://haneoka.org/intl/zh-CN/live2d/003_casual_winter_01_outer/（BanG Dream! 要乐奈） | `resources/live2d/003_casual_winter_01_outer/` |
| Javreak-Out | — | 作者公开发布的自制 GBA 游戏；上游 GitHub 仓库目前没有 SPDX 许可证文件 | https://github.com/Sherlono/Javreak-Out ；https://javisherry.itch.io/javreak-out | `resources/roms/game.gba` |
| 背景音乐 `01_haruhikage.wav` | 8.2 s 片段 | 版权归原权利方，仅课程演示 | BanG Dream! 「春日影 / Haruhikage」，作者自行截取并转为 48 kHz WAV | `resources/music/` |
| 背景音乐 `02_starlight_run.wav`、`03_matcha_breeze.wav`、`04_neon_arcade.wav` | — | 自制，MIT | 由 `scripts/gen_demo_music.py` 合成 | `resources/music/` |
| 动作语音 `greet.mp3`、`liedown.mp3`、`matcha.mp3`、`stand.mp3` | — | 角色音频版权归原权利方，仅课程演示 | 取自 [RanaPet](https://github.com/bolt2012-china/RanaPet) 语音包（原文件名 `funny_woman.mp3`、`boring_woman.mp3`、`matcha_candy.mp3`、`live_yaru.mp3`） | `resources/sfx/` |

以下工具只在宿主机上使用，不随项目分发（手机 App 的构建工具由 `setup_toolchain.sh` 按需下载）：

| 名称 | 版本 | 许可 | 用途 |
|------|------|------|------|
| bleak | 3.1.0（实测） | MIT | 蓝牙代理与命令行桥的 BLE 访问，`pip install bleak` |
| OpenJDK（Eclipse Temurin） | 17 | GPLv2 + Classpath Exception | 编译手机 App |
| aapt2、D8（r8）、apksig | 8.2.x | Apache-2.0 | 手机 App 的资源链接、dex 转换与签名，取自 Google Maven（阿里云镜像） |
| `android.jar` | API 34 | Android SDK 许可 | 手机 App 的编译期接口，取自 https://github.com/Sable/android-platforms |

除上述组件以外，`src/`、`tests/`、`scripts/`、`tools/` 中的代码均为本项目自行编写。

### 7.3 Agent 使用情况

- **参与的工作**：在 Cursor 中使用 AI 编程助手，参与了方案讨论（多核分工、PV-GPU 架构）、规范查阅（VirtIO 寄存器与命令格式）、mGBA 的 freestanding 适配、驱动与测试代码的编写、一键连接与手机配套 App 的编写、问题定位（§6），以及文档整理。
- **我的验证方式**：
  - 所有功能都以真实的交叉编译和 4 核 QEMU 运行为准，并有对应的自动或手动测试；Agent 给出的寄存器偏移、结构体布局、协议字段都按规范或实际运行结果核对过。
  - 时序相关的测试会重复运行，不以单次通过作为结论。§6.1、§6.2 的两个问题就是这样发现的：在此之前的文档曾写着“11/11 稳定通过”，重复运行后才暴露出偶发失败。
  - 报告中的数字都来自 `tests/test_results.md` 或注明了来源的手动测试；无法在开发容器中验证的内容（原生窗口、真机蓝牙、手机 App）都由我在真机上操作确认，并在 §1.3 和测试记录中明确标出。

---

## 附录：演示视频内容

`demo.mp4`（约 3–5 分钟）包含：

1. 项目名称、作者、主要内容简介；说明运行环境（Linux、QEMU 版本、显示方式）。
2. `make` 与 `./scripts/run_qemu.sh` 启动自制内核，展示 4 核启动日志。
3. **连续录制**：按 `1` 进入游戏实际游玩，同时播放背景音乐，演示暂停、切歌、调音量和存读档（保留系统原始音轨）。
4. 扩展功能：shell 中的 `ps`、`perf`、`ls`；按 `2` 进入 Live2D 角色界面演示 4 个动作、语音与口型；`gpustress on` + `gpupolicy fifo|prio` 对比。
5. 蓝牙：点击 REAL CAT，真实小猫随按键同步动作；点击 PHONE，手机配套 App 实时显示收到的 AI-CRC8 帧与单字节指令，并与电脑终端的发送日志对照。
6. 运行 `python3 scripts/run_tests.py`，展示 10/10 通过。
