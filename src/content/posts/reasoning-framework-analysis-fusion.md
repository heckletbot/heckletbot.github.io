---
title: "融合算子：总览与何时动手"
description: "这是「优化杠杆」里图和 Kernel 的展开，不是另一套分析顺序。仍先判 Bound，再决定融不融、融哪一层。"
date: 2026-08-27
tags:
  - 推理
draft: false
listed: false
---
<span id="fusion--文档"></span>

这是「优化杠杆」里**图和 Kernel** 的展开，不是另一套分析顺序。仍先判 Bound，再决定融不融、融哪一层。

七段工作流：识别机会 → 设计数据流/tiling → 选 SIMD/CV/SIMT → 写 kernel → 跨架构 → 接到 vllm-ascend → msprof 再迭代。

```mermaid
flowchart TD
  P[模型/算子 Profiling] --> B{Bound?}
  B -->|GM 多次扫描 / 中间物化| V[Vector 内核融合]
  B -->|一串小 kernel| V
  B -->|Matmul 后紧跟激活且 Vector 闲| CV["CV 融合 __mix__"]
  B -->|AllReduce 后立刻算| CC[通算 / 图 pass]
  B -->|Cube 已饱和 / 切法冲突| X[不融]
  V --> I[路径 A 调通 → B 换层 → C 图 pass]
  CV --> I
  CC --> I
  I --> M[msprof: GM 降、UB 升、流水重叠]
```

---

## 三层融合（先能分开说）

| 层 | 做什么 | 典型 |
|----|--------|------|
| 内核 | 多个算子合成一个 AI Core kernel | Residual+RMSNorm；Matmul+激活（CV） |
| 图 | FX 上 pattern match，换成融合 op | RMSNorm+Quant；AllReduce+RMSNorm |
| 通算 | HCCL 与 Matmul 重叠（MC²） | AllGather+Matmul；走高层 API，不是 `__mix__` kernel |

内核里再分：

- **Vector**：连续 elementwise，中间量留 UB  
- **CV**（`__mix__(1,2)`，解耦架构）：Cube → L0C → UB → Vector，少一次 GM 往返  

**不要融**：Cube 已饱和；融合让 tiling 更难却没有访存收益；两段需要不同并行切法。
