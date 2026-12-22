/**
 * X (Twitter) 去广告 - Quantumult X 轻量高性能版
 * 仅过滤 instructions[].entries / moduleItems 中的推广内容，零全树拷贝
 */

if (!$response || !$response.body) {
  $done({});
}

try {
  const data = JSON.parse($response.body);
  const modified = stripPromotedFromRoot(data);
  $done(modified ? { body: JSON.stringify(data) } : {});
} catch (e) {
  $done({});
}

function isPromotedEntry(entry) {
  if (!entry || typeof entry !== "object") return false;

  // 1. 最常见：entryId 以 promoted- 或 promoted_ 开头
  if (typeof entry.entryId === "string" && /^promoted[-_]/i.test(entry.entryId)) {
    return true;
  }

  // 2. 单条推文 promotedMetadata 标记
  const content = entry.content;
  if (content) {
    if (content.promotedMetadata) return true;
    if (content.itemContent && content.itemContent.promotedMetadata) return true;
  }

  // 3. 模块内嵌项 promotedMetadata 标记
  if (entry.item && entry.item.itemContent && entry.item.itemContent.promotedMetadata) {
    return true;
  }

  return false;
}

function filterInstructions(instructions) {
  if (!Array.isArray(instructions)) return false;
  let changed = false;

  for (const ins of instructions) {
    if (!ins || typeof ins !== "object") continue;

    // 常规时间线数组 entries
    if (Array.isArray(ins.entries)) {
      const len = ins.entries.length;
      ins.entries = ins.entries.filter((entry) => {
        if (isPromotedEntry(entry)) return false;
        // 同步清理折叠模块内的推广项
        if (entry.content && Array.isArray(entry.content.items)) {
          const innerLen = entry.content.items.length;
          entry.content.items = entry.content.items.filter((sub) => !isPromotedEntry(sub));
          if (entry.content.items.length !== innerLen) changed = true;
        }
        return true;
      });
      if (ins.entries.length !== len) changed = true;
    }

    // 单个插入项 entry
    if (ins.entry && isPromotedEntry(ins.entry)) {
      delete ins.entry;
      changed = true;
    }
  }

  return changed;
}

function stripPromotedFromRoot(root) {
  const paths = [
    root?.data?.home?.home_timeline_urt?.instructions,
    root?.data?.user?.result?.timeline_v2?.timeline?.instructions,
    root?.data?.user?.result?.timeline?.timeline?.instructions,
    root?.data?.search_by_raw_query?.search_timeline?.timeline?.instructions,
    root?.data?.threaded_conversation_with_injections_v2?.instructions,
  ];

  let changed = false;
  for (const instructions of paths) {
    if (filterInstructions(instructions)) changed = true;
  }
  return changed;
}
