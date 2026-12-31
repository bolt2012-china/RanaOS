# RanaOS 测试记录

本文件是报告引用的**完整测试记录**。每个测试写明编号、目的、运行方式、预期结果与实际结果。自动测试的原始输出由脚本生成在 [`test_results.md`](test_results.md)。

## 目录与入口

```
tests/
├── README.md          # 本文件：测试用例说明与记录
├── test_results.md    # 最近一次全量运行的自动生成结果
├── kernel/
│   └── kernel_tests.c # 内核态测试例程（按启动参数 test=Txx 执行，链接进内核）
└── apps/              # EL0 测试程序（打包进 SimpleFS /bin/）
    ├── test_syscall.c   # 系统调用 / IPC / 坏指针
    ├── test_isolation.c # 越权访问内核地址
    ├── test_vm.c        # mmap 按需分页 + COW fork
    └── test_gpu.c       # PV-GPU 上下文、配额、FIFO vs PRIO
```

```bash
python3 scripts/run_tests.py                 # 全部自动测试（T01–T07、T09–T11），写入 tests/test_results.md
python3 scripts/run_tests.py --case T07      # 单独运行一项
python3 scripts/run_tests.py --case T09 T11  # 运行多项
python3 scripts/run_tests.py --list          # 列出全部用例
python3 scripts/run_tests.py --verbose       # 同时打印每个用例的 QEMU 串口日志
make test                                    # 等价于构建后运行全部用例
```

**工作方式**：每个用例都会复制一份磁盘镜像，再启动一个独立的 `qemu-system-aarch64`（4 核，`-display none`），通过 `-append "test=Txx"` 让内核执行对应例程。内核打印 `[TEST-RESULT] Txx: PASS|FAIL` 后经 PSCI 关机，脚本据此判定，并按需额外检查：录下的 WAV 波形（T05/T07）、EL0 程序的输出（T03/T10/T11）。整个测试套件不需要显示器、声卡或 GPU。

**实际结果所在环境**：WSL2 Ubuntu 20.04，Linux 6.18，QEMU 9.1.2，`aarch64-linux-gnu-gcc` 9.4.0，Python 3.8.10。移除虚拟小猫后最近一次全量运行 10/10 通过，耗时约 7.6 s（移除前 12 项在原生 Ubuntu 24.04、QEMU 8.2.2 上也全部通过；移除后尚未在 24.04 上重跑）。修复 T02/T09 后又单独各跑 10 次，均全部通过（见 [T02](#t02) 与 [T09](#t09) 的说明）。时间类指标会随宿主机负载波动，表中给出的是该次运行的数值，必要时附重复运行的区间。

## 用例与功能对应

| 功能 | 自动测试 | 手动 / 演示 |
|------|----------|-------------|
| 固定功能：GBA 游戏 | T06、T07 | M01 |
| 固定功能：后台音乐 | T05、T07 | M01 |
| 内核基础：启动、MMU、内存分配 | T01 | — |
| 扩展 E1：4 核 SMP 绑核与同步 | T02、T07 | — |
| 扩展 E2：EL0 隔离、ELF、系统调用 | T03 | M01（shell） |
| 扩展 E3：SimpleFS 与即时存档 | T04、T06 | M01 |
| 扩展 E4：PIP 互斥锁与实时剖析 | T09 | M01（`perf`） |
| 扩展 E5：按需分页与 COW fork | T10 | — |
| 扩展 E6：PV-GPU 调度与 Live2D | T11 | M02 |
| 扩展 E7：RanaPet 蓝牙协议与动作语音 | — | M02、M03、M04 |
| 扩展 E8：一键连接（鼠标点击、`ranalink.0` 控制口、宿主机蓝牙代理） | — | M03、M04 |

---

## 自动测试（T01–T07、T09–T11）

编号 T08（虚拟小猫协议测试）与 T12（虚拟小猫一键连接）已随虚拟小猫一起移除，其余编号保持不变。蓝牙协议改由真猫（M03）与手机（M04）手动验证。

### T01 启动、4 级页表、定时器与内存分配
- **目的**：确认内核完成 EL2→EL1 引导并运行在高半核地址，定时器可用，PMM/KHeap 在正常和资源不足时都表现正确。
- **运行**：`python3 scripts/run_tests.py --case T01`
- **步骤**：检查 `SCTLR_EL1.M` 与当前 PC 是否位于 `0xFFFF0000...`；睡眠 60 ms 后比较 `CNTPCT_EL0` 差值；分配并释放物理页与堆内存，检查 4 KB 对齐；**边界**：申请 100 万页物理内存与 256 GB 堆内存。
- **预期**：`mmu=1 high_va=1`；`timer_dt` 位于 40–500 ms；对齐正确；超大申请返回 `0/NULL`，内核不 panic。
- **实际**：PASS（0.90 s）。`mmu=1 high_va=1 timer_dt=60221us pmm=1 oom=1 heap=1 free_pages=129174`。

<a id="t02"></a>
### T02 4 核 SMP 调度、绑核与锁
- **目的**：确认 4 个核都在运行，亲和性掩码有效，自旋锁与阻塞互斥锁在 4 核高争用下不丢更新、不死锁。
- **运行**：`python3 scripts/run_tests.py --case T02`
- **步骤**：每个核绑定一个自旋锁 worker（各累加 50 000 次）和一个互斥锁 worker（各累加 5 000 次）；记录各 worker 实际运行的 CPU；8 s 超时。
- **预期**：`online=4`，`cpu_mask=0xf`，`spin_cnt=200000`，`mtx_cnt=20000`。
- **实际**：PASS（0.96 s）。`online=4 cpu_mask=0xf spin_cnt=200000/200000 mtx_cnt=20000/20000`。
- **说明**：互斥锁原先在释放时总是把锁直接交给等待者，高争用下会形成“锁护航”，每次加锁都要经过一次跨核唤醒，耗时随宿主机调度在 0.2 s 到 8 s 以上之间波动，约 1/3 的运行超时失败。改成“只对更高优先级的等待者直接交接，同优先级的等待者唤醒后重新竞争”之后，连续 10 次运行耗时 0.62–1.23 s，全部通过（详见报告 §6）。

### T03 EL0 隔离、ELF64 加载与系统调用
- **目的**：确认用户程序运行在独立地址空间，非法访问只会杀死该进程，系统调用能正确拒绝坏参数。
- **运行**：`python3 scripts/run_tests.py --case T03`
- **步骤**：加载 `/bin/test_syscall.elf`，测试 getpid、计时与睡眠、IPC 自发自收、文件读写删除，以及内核地址/空指针参数和未知调用号；加载 `/bin/test_isolation.elf`，让它在 EL0 写内核地址 `0xFFFF000040100000`；随后再启动一个正常进程；最后加载一个不存在的 ELF。
- **预期**：`test_syscall` 返回 0，坏指针返回 `E_FAULT`，未知调用号返回 `E_NOSYS`；越权进程触发 Data Abort（`ec=0x24`），以 `-11` 退出，内核继续运行；后续进程返回 0；加载缺失 ELF 返回负值。
- **实际**：PASS（1.63 s）。`syscall_test=(pid=5,rc=0) fault_iso=(pid=6,rc=-11,fault=1,far=0xffff000040100000) post_recovery=(pid=7,rc=0) bad_elf=-1`。

### T04 VirtIO-Blk 与 SimpleFS 持久化
- **目的**：确认文件读写删除正确、重启后数据仍在、坏参数和坏镜像能被拒绝。
- **运行**：`python3 scripts/run_tests.py --case T04`（脚本内部启动 3 次 QEMU）
- **步骤**：第 1 次启动：读写、覆盖、删除 `/tmp` 文件，并测试相对路径、不存在的文件、超出容量的写入；第 2 次启动使用同一镜像，读回第 1 次写入的 8 KB 文件逐字节比较；第 3 次启动前把超级块前 4 字节改成 `DEADBEEF`。
- **预期**：`rw=1 del=1`；三种错误分别返回 `-22/-2/-28`；重启后 `match=1`；坏镜像 `fs_is_mounted=0` 且不 panic。
- **实际**：PASS（2.60 s）。`rw=1 del=1 bad_path=-22 no_ent=-2 too_big=-28`；`read_rc=0 len=8192 match=1`；`fs_is_mounted=0`。

### T05 独立背景音乐与混音器
- **目的**：确认 Core 2 能独立播放 SimpleFS 中的音乐，控制命令正确，输出的是真实非静音波形。
- **运行**：`python3 scripts/run_tests.py --case T05`
- **步骤**：扫描 `/music/` 曲库并开始播放；依次测试暂停、恢复、切歌、静音，以及越界音量（250）和非法命令；QEMU 使用 `-audiodev wav` 录音，脚本分析 WAV 文件。
- **预期**：曲目数 ≥ 2；暂停后 `playing=0`；越界音量被截断，非法命令返回 `E_INVAL`；输出 ≥ 24 000 帧；WAV 为 48 kHz 双声道，峰值 > 2000，非静音样本 > 50%。
- **实际**：PASS（2.16 s）。`tracks=4 frames=96256 non_silent=87 paused=1 vol_clamp=1 inv=-22`；WAV `48000 Hz 2ch peak=18128 nonzero=88.0%`。

### T06 mGBA 运行、画面、输入与即时存档
- **目的**：确认 GBA 游戏能进入实际画面并持续渲染，按键能改变画面，即时存档和读档可用。
- **运行**：`python3 scripts/run_tests.py --case T06`
- **步骤**：从 SimpleFS 加载 `/roms/game.gba`，在 Core 1 运行；三次采样帧计数；注入 `Enter`、`Z`、`Right` 等按键并比较前后帧哈希；执行存档到 `/saves/slot1.state` 再读档；发送非法控制码。
- **预期**：帧数持续增长；非黑像素 > 500；按键前后哈希不同；存读档返回 0；非法控制码返回 `E_INVAL`。
- **实际**：PASS（4.46 s）。`frames=16->73->87 fps=35 nonblack=2906 hash=0xbfa8bf11->0x913ff811 save=0 load=0 inv=-22`。

### T07 固定功能并发：GBA + 后台音乐 + HUD
- **目的**：直接验证题目要求的“游戏运行并接受操作的同时，独立音乐持续播放”。
- **运行**：`python3 scripts/run_tests.py --case T07`
- **步骤**：同时启动 GBA（Core 1）、BGM（Core 2）和 HUD 合成（Core 0），观测 1.5 s，期间持续注入按键；统计三路增量并分析录下的 WAV。
- **预期**：GBA 帧增量 ≥ 35 且画面哈希变化；GPU 刷新 ≥ 15 次；音频输出 ≥ 48 000 帧，非静音周期 ≥ 40；WAV 非静音样本 > 85%。
- **实际**：PASS（2.51 s）。`d_gba=68 (fps=45) hash_chg=1 | d_gpu=50 | d_snd=73728 bgm_non_silent=115/115`；WAV `nonzero=96.8%`。

<a id="t09"></a>
### T09 优先级继承互斥锁（PIP）A/B 对比与实时剖析器
- **目的**：确认 PIP 能解决经典的优先级反转，并在释放后恢复原优先级；剖析器能采集调度与音频指标。
- **运行**：`python3 scripts/run_tests.py --case T09`
- **步骤**：在 Core 3 上构造三任务场景：L（优先级 5）持锁，M（优先级 3）CPU 密集运行 220 ms，H（优先级 1）随后争锁。L 会持锁直到 H 开始争锁，然后执行约 20 ms 的临界区。分别在关闭 PIP 和开启 PIP 下运行一次，记录 H 的等待时间与 L 的优先级变化。
- **预期**：关闭 PIP 时 H 等待 ≥ 150 ms；开启 PIP 时 H 等待 ≤ 65 ms，且不到关闭时的 1/3；L 被提升到 1，释放后恢复为 5；`pi_boosts ≥ 1`，Core 3 的切换和唤醒延迟计数非零，音频周期计数非零。
- **实际**：PASS（1.12 s）。`no_PIP=213ms vs PIP=8ms | L_prio 5->1->5 | boosts=1 | audio_per=49 misses=2`。修复后重复 10 次：关闭 PIP 为 182–237 ms，开启 PIP 为 0–30 ms，全部通过。
- **说明**：原测试中 L 的临界区只按 20 ms 校准，M 和 H 要靠跨核 IPI 才能开始在 Core 3 上抢占。宿主机一旦让 IPI 延迟超过 20 ms，L 就已经释放了锁，H 不需要等待，约 1/3 的运行因此失败。现在 L 会等到 H 真正开始争锁，测试不再依赖 IPI 的到达时间。`misses` 是 Core 2 音频周期超时的次数：M 空转期间宿主机线程繁忙，偶尔出现 0–3 次，本项不把它作为判定条件。

### T10 按需分页与写时复制 fork
- **目的**：确认 `mmap` 不预先分配物理页，`fork` 共享页面并在写入时才复制，进程退出后不泄漏物理页。
- **运行**：`python3 scripts/run_tests.py --case T10`
- **步骤**：EL0 程序 `/bin/test_vm.elf` 映射 4 MB，只访问其中 4 页，然后 `munmap`；测试未对齐和越界 `mmap`；映射 8 页后 `fork`，子进程读全部页、写其中 2 页，以状态 42 退出；父进程 `waitpid` 后确认自己的数据未被改动，再写第 0 页验证引用计数为 1 时就地恢复可写。
- **预期**：4 MB 映射只产生 4 次缺页；非法 `mmap` 返回 `E_INVAL`；子进程状态为 42，父进程数据不变；出现 COW 缺页与就地提升；退出后 `free_delta=0`。
- **实际**：PASS（0.71 s）。`demand_faults=4 phys_used=6 (saved 1020 pages)`；`child status=42 shared=26 cow_faults=5 in_place=2`；`free_delta=0`。

### T11 PV-GPU 半虚拟化调度器
- **目的**：确认图形作业调度器的隔离、配额、优先级抢占和自动回收；本项在没有浏览器、没有 GPU 的环境下运行，使用内核软件后端。
- **运行**：`python3 scripts/run_tests.py --case T11`
- **步骤**：EL0 程序 `/bin/test_gpu.elf` 先测非法优先级、空描述符、非法 opcode；创建 `quota=2` 的上下文连续提交 3 个作业；然后 `fork`：子进程（优先级 6）提交 8 个重负载作业，父进程（优先级 1）提交 3 个交互帧并等待 fence，分别在 FIFO 和 PRIO 策略下测量；子进程不销毁上下文直接退出。
- **预期**：坏参数分别返回 `E_INVAL/E_FAULT/E_INVAL`；第 3 个作业返回 `E_AGAIN`；PRIO 的高优先级平均等待低于 FIFO，且至少发生 1 次抢占；完成作业 ≥ 20；子进程退出后上下文数回到基线。
- **实际**：PASS（1.13 s）。`FIFO hi_wait_avg=134.1ms vs PRIO hi_wait_avg=6.9ms, preempts=3, rej=2, total_done=25, active_ctxs=1->1, backend=Kernel-SW-Fallback`。多次运行中 FIFO 为 70–153 ms，PRIO 为 3–10 ms。

---

## 手动 / 演示测试（M01–M04）

这几项依赖显示器、扬声器、浏览器或蓝牙硬件，无法放进无头的自动测试，但都会在演示视频中实际操作。

### M01 交互演示：GBA + 后台音乐同时运行
- **目的**：在真实显示、输入和声音下确认固定功能，同时检查 HUD、按键和 shell 命令。
- **步骤**：
  1. `./scripts/run_qemu.sh`（宿主机 QEMU 有 GTK/SDL 和 PulseAudio/PipeWire 时打开原生窗口，否则自动打开 Web GUI `http://127.0.0.1:6080`）。
  2. 启动器中按 `1` 进入 GBA；用 `Enter` 开始游戏，用方向键/`Z` 操作，确认能进入关卡。
  3. 游戏进行中确认背景音乐持续播放；按 `P` 暂停/继续，`N` 切歌，`[` `]` 调音量，`M` 静音。
  4. `F5` 存档，继续游戏后 `F6` 读档，画面回到存档时刻。
  5. 在串口终端输入 `sysinfo`、`ps`、`perf`、`ls`、`bgm status`。
- **预期**：画面持续刷新并响应按键；音乐与游戏同时进行、不中断；BGM 控制生效；读档恢复到存档画面；shell 命令有输出。
- **实际**：开发机（Web GUI）上操作正常，与 T06/T07 的自动结果一致；完整过程见 `demo.mp4`。

### M02 Live2D 角色、动作语音与口型同步（Web GUI）
- **目的**：确认 PV-GPU 在接入浏览器 WebGL2 后端后，由内核作业驱动 Live2D 动作，Core 2 播放语音并输出口型包络。
- **步骤**：
  1. `./scripts/run_qemu.sh --web`，用 Chrome/Edge 打开 `http://127.0.0.1:6080`（建议 `Ctrl+F5` 强制刷新）。
  2. 按 `2` 进入角色界面，确认状态栏为 `PV-GPU [HW:...]`，默认姿态为 `kime01`。
  3. 依次按 `G`（打招呼）、`D`（趴下）、`E`（吃抹茶糖）、`X`（站立）。
  4. 串口输入 `gpuinfo`；再输入 `gpustress on`，在 `gpupolicy fifo` 与 `gpupolicy prio` 之间切换，观察高优先级等待时间的变化。
- **预期**：每个动作播放对应的 motion 与语音；BGM 在语音期间暂停，语音结束后从暂停处继续；嘴型随语音开合；`gpuinfo` 显示 `WebGL-HW` 后端，且 FIFO 下高优先级等待明显大于 PRIO。
- **实际**（2026-12-17，通过脚本驱动浏览器与 WebSocket 验证）：静态资源均返回 HTTP 200；PV-GPU 握手 `hw=1`；3 段 SFX 均被解码；口型包络峰值 1000/1000；每次动作都下发了 BLE 字节帧（WebSocket 帧头 `0x03`）。

### M02b Live2D 进入原生 QEMU 窗口（无头浏览器回传）
- **目的**：确认原生 GTK/SDL 窗口中的角色界面显示由宿主机无头 Chrome/Chromium 渲染的 Live2D，且画面不闪烁。
- **前提**：宿主机有 GTK/SDL 版 QEMU、`$DISPLAY`，并安装了 Chrome 或 Chromium（可用 `RANAOS_CHROME=/path/to/chrome` 指定）。
- **步骤**：
  1. `./scripts/run_qemu.sh`，终端应依次出现 `[PVGPU-HOST] ring at pa=0x405ac000 ...` 和 `[PVGPU-HOST] Live2D renderer online: Headless ...`。
  2. 按 `2` 进入角色界面，再依次按 `G`、`D`、`E`、`X`。
  3. 观察右下角 HUD 的 `L2D=…fps`；关闭窗口后确认 `/dev/shm`（或 `/tmp`）下没有残留的 `ranaos-native-*.ram`。
- **预期**：角色区域显示 Live2D 并随按键切换动作、随语音开合嘴型；`L2D` 帧率大于 0；动作切换和语音期间画面不闪烁；结束浏览器进程后角色区域停在最后一帧，不会切换成别的画面。
- **实际**：容器内以 `pvgpu_host.py --renderer fake` 及模拟网页的 WebSocket 客户端验证回传链路：命令环与渲染目标被正确定位，内核稳定扫描出约 24 帧/秒，HUD 显示 `L2D=24fps`；`run_qemu.sh` 退出后共享内存文件被删除。2026-12-20 在 Ubuntu 24.04.5（QEMU 8.2.2）上用无头 Chromium 161 验证：页面报告 `Live2D Ready (wasm) | ANGLE (Google, Vulkan 1.3.0 (SwiftShader ...))`，进入角色界面后宿主机统计 23–24 帧/秒、0 丢帧，内核帧缓冲中角色区域显示 Live2D（默认 `kime01`），按 `G` 切到挥手（`bye_01`）、按 `E` 切到 `smile_02`，HUD 显示 `L2D=24fps`。同一环境下当时的自动测试全部通过。

### M03 一键连接真实 RanaPet 小猫（蓝牙）
- **目的**：在真机上确认界面一键连接、蓝牙链路与动作。
- **前提**：小猫开机并在蓝牙范围内（约数米）；宿主机有蓝牙适配器。Linux 下 `pip install bleak`；WSL2 下在 Windows 的 Python 中 `pip install bleak`，脚本会自动使用。
- **步骤**：
  1. `./scripts/run_qemu.sh`。终端应出现 `Cat link agent: ...`，说明代理已启动。
  2. 按 `2` 进入角色界面，点击 **REAL CAT**（或按 `B`）。面板依次显示 `SCANNING`、`CONNECTING`、`CONNECTED`。
  3. 按 `G/D/E/X`，观察小猫动作；HUD 显示协议（`AI-CRC8` 或 `BLE-1B`）和收发计数。
  4. 再次点击 REAL CAT 断开。
- **预期**：连接后小猫依次做出打招呼、趴下、吃抹茶糖、站立的动作；面板状态与实际一致。
- **实际**（2026-12-20，WSL2 Ubuntu 24.04，Windows 侧 Python 3.13 + bleak 3.1.0）：
  - 点击 REAL CAT 后，代理在 Windows 侧扫描到广播名 `XLCX-374106` 的蓝牙模块（RSSI 约 -45 dBm），广播 FFE0 服务，连接成功，面板显示 `ble CONNECTED`。用户确认该模块就是小猫。
  - 该模块的 GATT 布局与 JDY-23 默认布局不同：FFE1 只支持无响应写入，notify 在 FFE2 上。代理按特征属性自动选择写入与 notify 特征，协议降级为 `BLE-1B`。
  - 按 `G` 后，用户在现场确认小猫实际做出了打招呼动作。
  - 以下情况在测试中已先后排除：连接前小猫未开机时扫描不到（14 个设备中没有 RanaPet）；早期版本因固定 UUID 写入失败，已修正。

<a id="m04"></a>
### M04 用手机验证蓝牙通信（没有真猫时）
- **目的**：没有小猫硬件时，用手机代替小猫的蓝牙模块，确认内核发出的动作指令经 `ranapet.0`、宿主机代理和真实的 BLE 无线链路送达另一台设备，且字节内容符合协议。
- **前提**：电脑端同 M03（bleak + 蓝牙适配器）；Android 5.0 以上、支持 BLE 广播的手机，安装仓库中的 `tools/ranapet_phone_app/RanaPetMonitor.apk`（安装方式见 [README §5.3](../README.md#53-用手机验证蓝牙通信没有真猫时)）。
- **手机端 App**（`com.ranaos.petmonitor`，本项目编写）：开启 GATT Server，提供 Nordic UART Service `6E400001`（RX `6E400002` 可写、TX `6E400003` 可 notify），广播数据中带服务 UUID，扫描响应中带设备名。每收到一次写入，就显示原始十六进制字节，并按协议解码：AI-CRC8 帧显示动作名、序号和 CRC 校验结果，单字节显示动作名。连接断开时显示原因码。
- **步骤与预期**：

| 步骤 | 操作 | 预期现象 |
|---|---|---|
| 1 | 手机打开 RanaPet BLE，点击“开始广播”并允许权限 | 状态为“正在广播”，日志显示“GATT Server 已启动”“BLE 广播开启成功” |
| 2 | 电脑 `./scripts/run_qemu.sh` | 终端出现 `Cat link agent: ...` 与 `[LINK-AGENT] transports: ble,phone` |
| 3 | 按 `2` | 面板显示 `AGENT ON`，REAL CAT 与 PHONE 两个按钮可用 |
| 4 | 点击 **PHONE**（或按 `H`） | 面板依次显示 `phone SCANNING`（约 6 s）、`phone CONNECTING`、`phone CONNECTED`；终端打印 `found phone ...` 与 `phone UART write=0002 ... notify=0003`；手机状态变为“已连接 (<电脑地址>)” |
| 5 | 按 `G` | 手机先收到 `AA 55 <SEQ> 03 02 43 01 <CRC>`（开机后第一次为 `AA 55 01 03 02 43 01 ED`），横幅显示 `AI-CRC8: 打招呼 GREET (0x43) (seq=1, CRC OK)`；约 250 ms 后收到 `43`，显示 `BLE-1B: 打招呼 GREET (0x43)`。电脑面板为 `Proto:BLE-1B Act:GREET`，`TX` 加 2，`ACK=0`；Live2D 播放打招呼动作与语音 |
| 6 | 依次按 `D`、`E`、`X` | 手机分别收到 `32`、`40`、`31`，显示趴下、吃抹茶糖、站立；`TX` 每次加 1 |
| 7 | 对照两端日志 | 电脑终端的 `[LINK-AGENT] phone TX: ...` 与手机日志的 `RX [...]: ...` 逐字节一致 |
| 8 | 再次点击 PHONE | 面板显示 `phone IDLE disconnected`；手机显示“连接已断开 ... status=19 (电脑端主动断开)”或类似原因码，状态回到“正在广播” |
| 9 | 关闭 QEMU 窗口 | 代理打印 `QEMU closed the link port; exiting` 并退出 |

- **shell 核对**：`link status` 显示 `state=phone/CONNECTED`；`pet state` 显示 `mode=BLE-1B`；`cat /logs/pet.log` 每个动作追加一条记录。
- **说明**：帧格式为 `AA 55 SEQ CMD LEN PAYLOAD CRC8`，动作命令 `CMD=03`、`PAYLOAD=<动作码> 01`，CRC-8 多项式 0x07、覆盖 SEQ 到 PAYLOAD。App 独立重新计算 CRC，因此 `CRC OK` 同时验证了内核的组帧与校验实现。若连接前已经按过动作键，SEQ 会大于 01、CRC 随之变化。每次重新连接后，第一次动作都会重新探测一次再降级。
- **常见失败**：

| 现象 | 原因 | 处理 |
|---|---|---|
| 面板 `NO AGENT` | 代理没有启动 | 检查是否用了 `--link-agent off`，看终端日志 |
| `phone ERROR need: pip install bleak` | 运行代理的 Python 没有 bleak | 安装 bleak（WSL2 下装在 Windows 的 Python 中） |
| `phone ERROR no phone BLE (...)` | 扫描不到手机 | 确认 App 显示“正在广播”、手机蓝牙已开、App 在前台、手机靠近电脑 |
| `phone ERROR ... TimeoutError` | 连接超时（10 s） | 手机靠近电脑；在 Windows 蓝牙设置中删除旧配对后重试 |
| App 显示“当前手机不支持 BLE 外设广播” | 手机硬件不支持外设模式 | 换一台手机 |
| App 显示“广播开启失败，错误码：…” | 系统广播资源被占用或蓝牙状态异常 | 关闭其他正在广播的 App，重开蓝牙后重试 |

- **能证明与不能证明**：能证明真实蓝牙空中链路，以及发送方向的字节（AI-CRC8 探测帧和单字节降级）正确。App 不回应答，因此 AI-CRC8 的应答路径、坏 CRC 后的恢复不在此项覆盖范围内。
- **实际**（2026-12-20，WSL2 Ubuntu 24.04，Windows 侧 Python + bleak）：
  - 第一版 App 能连上，但电脑一发送动作指令，手机就显示“连接已断开”。随后加入断开原因码、写入请求日志，并在回复写入请求时带回收到的数据；换上这一版后，连接保持正常，手机端收到并显示了动作指令。断开具体是哪一项改动消除的，没有单独复现区分。
  - 用户确认手机端 App 显示了电脑发出的动作指令。【待补：手机型号、Android 版本，以及手机日志截图中的实际字节】
