---
title: "昇腾 Qwen3.5-122B 优化方案"
description: "记录 Qwen3.5-122B 在昇腾上的五项关键优化，以及各项对应的细稿。"
date: 2026-08-26
tags:
  - 昇腾
  - 推理
draft: false
listed: true
---
五项关键优化单独成文；其余特性只记在 [00-overview.md](/posts/ascend-qwen35-122b-opt-00-overview/)。

主文：[key-optimizations.md](/posts/ascend-qwen35-122b-opt-key-optimizations/)

| # | 优化 | 收益 | 细稿 |
|---|------|------|------|
| 1 | 先 P 后 D 调度 | 单并发 TTFT ↓ 70ms+；纯文本再降 20ms+ | [11-layerwise-cpcd.md](/posts/ascend-qwen35-122b-opt-11-layerwise-cpcd/) |
| 2 | KV batch sync | TTFT 606→531ms（↓75ms） | [12-kv-batch-sync.md](/posts/ascend-qwen35-122b-opt-12-kv-batch-sync/) |
| 3 | 细粒度 APC | TTFT ↓ 10ms+（TP4，前缀命中 1k） | [07-fine-grained-apc.md](/posts/ascend-qwen35-122b-opt-07-fine-grained-apc/) |
| 4 | Prefill Inductor 图级编译优化 | 不定长并发 TTFT ↓ 10ms+ | [08-prefill-inductor.md](/posts/ascend-qwen35-122b-opt-08-prefill-inductor/) |
| 5 | MTP 零气泡 | 同步气泡 5ms+→\~1ms，TPOT ↓ 1ms+ | [14-mtp-zero-bubble.md](/posts/ascend-qwen35-122b-opt-14-mtp-zero-bubble/) |
