---
title: "推理框架系统分析"
description: "给出拿到新模型后观察、定位瓶颈并选择优化方向的固定顺序。"
date: 2026-08-27
tags:
  - 推理
draft: false
listed: true
---
目标：拿到一个新模型，能按固定顺序观察、定位瓶颈、说出优化方向。

快速查阅 [新模型优化对照清单](#checklist)。

## 拿到新模型时怎么走

```mermaid
flowchart LR
  A[定场景] --> B[跑基线]
  B --> C[分层观察]
  C --> D[判 Bound]
  D --> E[选杠杆]
  E --> F[改一处再测]
  F --> C
```

1. **定场景**：负载长什么样、SLO 是吞吐还是时延、硬件和并行怎么切。
2. **跑基线**：Throughput、TTFT、TPOT、显存、NPU 利用率，先有对照数字。
3. **分层观察**：框架调度 → Runtime / 数据通路 → 算子 Kernel → 硬件利用率。
4. **判 Bound**：Compute / Memory / Scheduling / Communication / Framework。
5. **选杠杆**：先参数，再框架路径，再融合和 Kernel；一次只改一类。
6. **改一处再测**：对比基线，无效就回退，记下「为什么无效」。

## 分析一句话

先用业务负载拿到基线，再按框架 / 调度 / 数据通路 / 算子往下看，用 Bound 类型决定动参数、改执行路径，还是融 Kernel；每次只验证一个假设。

<details>
<summary>相关笔记</summary>

- [推理框架负载均衡路由器](/posts/reasoning-lb-router/)
- [llm-d：EPP 预测调度 Scorer 与 Coordinator](/posts/llm-d-epp/)
- [Mooncake 功能学习计划](/posts/mooncake-learning-plan/)
- [vLLM KV Connector V1](/posts/kv-connector-v1/)
- [Mooncake KV Connector 源码学习笔记](/posts/mooncake-kv-connector/)
- [vLLM-Ascend 0.30 上测 Mooncake](/posts/vllm-ascend-030-mooncake-test/)
- [切分策略学习笔记](/posts/parallelism-learning/)

</details>
