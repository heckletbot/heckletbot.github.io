---
title: "现场笔记"
description: "这里收的是后来补进来的原文笔记：集合通信、并行策略、推理优化现场流程，以及 DeepInfer 的均衡、存储和投机验证。分析顺序仍走 系统分析；切分的展开稿在 parallelism-learning。"
date: 2026-08-27
tags:
  - 推理
draft: false
listed: false
---
这里收的是后来补进来的原文笔记：集合通信、并行策略、推理优化现场流程，以及 DeepInfer 的均衡、存储和投机验证。分析顺序仍走 [系统分析](/posts/reasoning-framework-analysis/)；切分的展开稿在 [parallelism-learning](/posts/parallelism-learning/)。

读法：先保留各篇里的原文段落，段落后的「补充」只加引用、图和必要核对。标了「待核对」的句子，是原文和公开材料对不上、或代码尚未开源的地方。

| 文档 | 原文在写什么 |
|------|----------------|
| [01-collectives.md](/posts/reasoning-framework-analysis-notes-01-collectives/) | 点对点和集合通信算子 |
| [02-parallel-strategies.md](/posts/reasoning-framework-analysis-notes-02-parallel-strategies/) | DP / TP / EP / PP，以及 SP、CP 的入口 |
| [03-optimization-practice.md](/posts/reasoning-framework-analysis-notes-03-optimization-practice/) | 场景、基线、打点、队列、P/D 配比、内核、精度、内存 |
| [04-deepinfer-balance.md](/posts/reasoning-framework-analysis-notes-04-deepinfer-balance/) | DeepInfer 的 Prefill / Decode / Encoder 均衡、EPLB、3FS、SWA replay、DSpark |

回到 [推理框架系统分析](/posts/reasoning-framework-analysis/)。
