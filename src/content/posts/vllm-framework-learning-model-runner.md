---
title: "vLLM Model Runner：V1 和 V2"
description: "这一份是 框架学习 里的 Model Runner 部分。读 docs/。名词用代码里的英文，说明用中文。函数短就贴原码，长就写它做哪几步，并链到 vLLM e80b6c6。"
date: 2026-12-23
tags:
  - vLLM
draft: false
listed: false
---
这一份是 [框架学习](/posts/vllm-framework-learning/) 里的 Model Runner 部分。读 `docs/`。名词用代码里的英文，说明用中文。函数短就贴原码，长就写它做哪几步，并链到 [vLLM `e80b6c6`](https://github.com/vllm-project/vllm/commit/e80b6c642f21fd5b24439825592f5b9ced36add8)。

Scheduler 分给这次 forward 的 block id，由 [KV cache](/posts/vllm-framework-learning-kv-cache/) 那一侧的 `KVCacheManager` 分配。

Model runner V2 把长期状态和本步输入分开，让设备直接消费设备上的结果，并用独立快照和缓冲池分开 CPU 与 GPU 的内存访问。目标是降低每一步执行的管理成本：CPU 下发一次，GPU 执行，结果回到 CPU。

| 文档 | 内容 |
|------|------|
| [docs/01-overview.md](/posts/vllm-framework-learning-model-runner-docs-01-overview/) | 两层解耦、官方九条主张、三处差别，以及什么配置走 V2 |
| [docs/02-persistent-batch.md](/posts/vllm-framework-learning-model-runner-docs-02-persistent-batch/) | Persistent batch：`condense` 与 `idx_mapping`，block table 怎么写到 GPU，以及 `input_ids` 怎么填 |
| [docs/03-async.md](/posts/vllm-framework-learning-model-runner-docs-03-async/) | 异步调度：batch queue 优先排下一批，V1 的 `synchronize`，V2 的 `UvaBufferPool`，以及 V1 采样前仍可能等待 D2H |
| [docs/04-sampler.md](/posts/vllm-framework-learning-model-runner-docs-04-sampler/) | Sampler：参数放进 slot，V1 和 V2 的 7 处不同，为什么换成 Triton，以及 Triton 算子表 |
| [docs/05-other-features.md](/posts/vllm-framework-learning-model-runner-docs-05-other-features/) | V2 其他特性：GPU 上准备输入和 UVA、模块拆分、`dummy_run`、`CudaGraphManager`、融合多步 draft 解码 |

提问稿仍在原来的 [vllm-mrv2-learning-plan/prompts](/posts/vllm-mrv2-learning-plan/)。正文以本目录的 `docs/` 为准。
