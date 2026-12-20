// auto-override.js
// 1. 每天自动拉取原作者 mihomoScript.js（失败时回退到缓存或原配置）
// 2. 不修改原作者源码，末尾叠加你的 rule-providers 与规则

const UPSTREAM_SCRIPT_URL =
  'https://raw.githubusercontent.com/AIsouler/MyClash/main/Script/mihomoScript.js';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 小时

const ruleProviderCommonDomain = {
  type: 'http',
  behavior: 'domain',
  format: 'mrs',
  interval: 86400,
};

function applyMyCustom(config) {
  if (!config || typeof config !== 'object') return config;

  if (!config['rule-providers']) {
    config['rule-providers'] = {};
  }

  Object.assign(config['rule-providers'], {
    Advertising: {
      ...ruleProviderCommonDomain,
      url: 'https://github.com/666OS/rules/raw/release/mihomo/domain/Advertising.mrs',
      path: './ruleset/Advertising.mrs',
    },
    '217heidai': {
      ...ruleProviderCommonDomain,
      url: 'https://raw.githubusercontent.com/217heidai/adblockfilters/main/rules/adblockmihomo.mrs',
      path: './ruleset/217heidai.mrs',
    },
  });

  if (!config['rules']) {
    config['rules'] = [];
  }

  // 防重复插入
  const customRules = [
    'RULE-SET,Advertising,AdBlock',
    'RULE-SET,217heidai,AdBlock',
  ];
  for (let i = customRules.length - 1; i >= 0; i--) {
    const rule = customRules[i];
    if (!config['rules'].includes(rule)) {
      config['rules'].unshift(rule);
    }
  }

  return config;
}

async function fetchUpstreamScript() {
  const storage = globalThis.$persistentStore || null;
  const cacheKey = 'myclash_upstream_script_v1';
  const timeKey = 'myclash_upstream_script_ts_v1';

  const now = Date.now();
  let cachedCode = '';
  let cachedTs = 0;

  if (storage && typeof storage.read === 'function') {
    cachedCode = storage.read(cacheKey) || '';
    cachedTs = Number(storage.read(timeKey) || 0);
    if (cachedCode && now - cachedTs < CACHE_TTL_MS) {
      return cachedCode;
    }
  }

  // 兼容常见 JS 运行时的 fetch / httpclient
  if (typeof fetch === 'function') {
    try {
      const resp = await fetch(UPSTREAM_SCRIPT_URL, { cache: 'no-store' });
      if (resp && resp.ok) {
        const text = await resp.text();
        if (text && text.includes('function main')) {
          if (storage && typeof storage.write === 'function') {
            storage.write(text, cacheKey);
            storage.write(String(now), timeKey);
          }
          return text;
        }
      }
    } catch (_) {
      // 网络失败走缓存回退
    }
  }

  return cachedCode || '';
}

function runUpstreamCode(code, config) {
  if (!code) return config;

  // 在隔离函数作用域内执行原作者脚本，避免污染全局
  const factory = new Function(
    'config',
    `${code}\n;if (typeof main === "function") { return main(config); } return config;`
  );
  const result = factory(config);
  return result && typeof result === 'object' ? result : config;
}

async function main(config) {
  let nextConfig = config;
  try {
    const upstreamCode = await fetchUpstreamScript();
    if (upstreamCode) {
      nextConfig = runUpstreamCode(upstreamCode, nextConfig);
    }
  } catch (_) {
    // 拉取或执行异常时保留原 config，防止整套配置崩溃
  }
  return applyMyCustom(nextConfig);
}
