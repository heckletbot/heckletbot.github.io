---
title: "vLLM 日志分析（与融合算子分开）"
description: "这是框架 / Host 路径上的观察手册：读部署日志、引擎日志、benchmark、profiling 文本，把现象对上 Scheduler、KV、排队、预处理，再决定改哪段代码。"
date: 2026-08-27
tags:
  - 推理
draft: false
listed: false
---
<span id="log-analyze--文档"></span>

这是**框架 / Host 路径**上的观察手册：读部署日志、引擎日志、benchmark、profiling 文本，把现象对上 Scheduler、KV、排队、预处理，再决定改哪段代码。

如果确认 Decode 气泡来自小 Kernel 或 GM 往返，可以直接看[算子融合](/posts/reasoning-framework-analysis-fusion/)。

接到总流程的哪一步：跑基线、改一处再测——用同一套 `tune_reports/` 数字说话。判 Bound 仍用日志关键字；**不要**把 compare 退出码当成 Bound 结论。

```mermaid
flowchart LR
  W[Warm up] --> B[bench 出 round_N]
  B --> A[日志切片 + 改点]
  A -->|确认后改代码| T[再 bench]
  T --> C[compare vs baseline]
  C -->|有收益| K[留改 / 可升基线]
  C -->|无收益| R[回退]
```

纪律：先结论和改点，**确认后再动代码**。默认阈值约 5%；脚本是「任一指标过线即有收益」，和「主指标必须过线」不是一回事。
