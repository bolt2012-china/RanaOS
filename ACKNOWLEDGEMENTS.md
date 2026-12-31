# 致谢

RanaOS 能做成现在这个样子，离不开下面这些项目、课程和硬件工作。

## 上海交通大学与课程

感谢 **上海交通大学** 开设操作系统课程与实验，也感谢 **上海交通大学 IPADS 实验室** 维护公开的课程仓库与实验材料。本项目是课程大作业中从零编写的自制内核，并没有复用 ChCore 源码；实验课里对启动、页表、异常、调度和 VirtIO 的训练，是后面能独立把 4 核多媒体内核跑起来的基础。

- 课程仓库：[SJTU-IPADS/OS-Course-Lab](https://github.com/SJTU-IPADS/OS-Course-Lab)
- 课程讲义：[https://sjtu-ipads.github.io/OS-Course-Lab/](https://sjtu-ipads.github.io/OS-Course-Lab/)

课程仓库以 [木兰宽松许可证第 2 版](https://github.com/SJTU-IPADS/OS-Course-Lab/blob/main/LICENSE) 发布。本项目自研代码另以 MIT 发布，两者互不替代。

## RanaPet 机器猫

屏幕上的蓝牙动作、AI-CRC8 帧格式、JDY-23 单字节指令和动作语音，都接到真实的要乐奈桌面宠物 **RanaPet** 上。没有这只小猫，RanaOS 的扩展部分只会停在屏幕动画。

- 硬件与固件仓库：[bolt2012-china/RanaPet](https://github.com/bolt2012-china/RanaPet)

RanaPet 仓库写明：角色形象与动画音频版权归 BanG Dream! / Bushiroad 等原权利方，仅用于个人 DIY 与非商业技术学习。RanaOS 沿用同一边界。

## 其他上游项目

- [mGBA](https://github.com/mgba-emu/mgba)：GBA 模拟核心（MPL-2.0）
- [dr_libs / dr_mp3](https://github.com/mackron/dr_libs)：MP3 解码
- [Live2D Cubism](https://www.live2d.com/)：角色运行时
- [Javreak-Out](https://github.com/Sherlono/Javreak-Out)：演示用自制 GBA 游戏
- QEMU、Arm 架构手册与 VirtIO 规范：运行平台与设备模型

完整许可表见 [`NOTICE`](NOTICE) 与 [`report.md`](report.md) 第 7 节。
