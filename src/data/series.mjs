// Chapter names are stable URL fragments as well as the suffixes of the Markdown file names.
// The order here is the reading order, independent of publication dates and file names.
export const series = new Map([
  ['parallelism-learning', [
    ['01-collectives', '集合通信算子'],
    ['02-strategies', '六种并行策略'],
    ['03-vllm', '从 vLLM 启动参数到前向通信'],
  ]],
  ['ascend-qwen35-122b-opt', [
    ['00-overview', '模型、部署与调优结果'],
    ['key-optimizations', '五项关键优化'],
    ['11-layerwise-cpcd', '分层传输与先 P 后 D 调度'],
    ['12-kv-batch-sync', 'KV Cache 批量传输'],
    ['07-fine-grained-apc', '细粒度 APC 与混合架构页对齐'],
    ['08-prefill-inductor', 'Prefill Inductor 图级编译优化'],
    ['14-mtp-zero-bubble', 'MTP 零气泡的实现'],
  ]],
  ['reasoning-framework-analysis', [
    ['process-01-problem', '怎样分析一个新模型', '分析方法'],
    ['process-02-observe', '模型、硬件与负载'],
    ['process-03-request-path', '一次请求的路径'],
    ['process-04-diagnose', '分层诊断与瓶颈判断'],
    ['process-05-levers', '如何选择优化手段'],
    ['checklist', '新模型优化对照清单'],
    ['process-06-speak', '口头讲稿：分析顺序'],
    ['log-analyze', '从日志定位问题', '日志与验证'],
    ['log-analyze-01-metrics-keywords', '指标与日志关键字'],
    ['log-analyze-02-code-map', '从日志定位到代码'],
    ['log-analyze-03-case-preprocess', '案例：图片下载拖高 TTFT'],
    ['log-analyze-05-benchmark-compare', '基线对比与收益判定'],
    ['log-analyze-04-speak', '口头讲稿：从日志到改动'],
    ['fusion', '何时考虑融合', '算子融合'],
    ['fusion-01-patterns', '按瓶颈选择融合模式'],
    ['fusion-02-implement', '编程模型、片上层次与 tiling'],
    ['fusion-03-integrate', '接入 vLLM-Ascend'],
    ['fusion-04-profile-arch', 'Profiling 验证与架构差异'],
    ['fusion-05-speak', '口头讲稿：融合决策'],
    ['notes', '现场笔记导读', '实践与案例'],
    ['notes-01-collectives', '集合通信算子'],
    ['notes-02-parallel-strategies', '并行策略'],
    ['notes-03-optimization-practice', '推理优化现场'],
    ['notes-04-deepinfer-balance', 'DeepInfer 均衡、缓存与投机验证'],
  ]],
]);

export const chapters = new Map();
for (const [parent, items] of series) {
  for (const [id, title, group] of items) {
    const slug = parent + '-' + id;
    if (chapters.has(slug)) throw new Error('Duplicate chapter: ' + slug);
    chapters.set(slug, { parent, id, title, group });
  }
}
