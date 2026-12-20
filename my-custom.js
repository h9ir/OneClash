(() => {
  const __origMain = typeof main === "function" ? main : null;
  let __inCustomMain = false;

  const AD_GROUP_CANDIDATES = [
    "ADBlock",
    "AdBlock",
    "adblock",
    "广告拦截",
    "去广告",
    "广告过滤",
    "REJECT",
  ];

  const resolveAdTarget = (config) => {
    const groups = Array.isArray(config["proxy-groups"])
      ? config["proxy-groups"]
      : [];
    const groupNames = new Set(
      groups.map((g) => g && g.name).filter((n) => typeof n === "string")
    );

    for (const candidate of AD_GROUP_CANDIDATES) {
      if (groupNames.has(candidate)) {
        return candidate;
      }
    }

    // 兜底：模糊匹配包含 adblock / 广告 / 拦截 的策略组
    const fuzzy = groups.find((g) => {
      if (!g || typeof g.name !== "string") return false;
      const lower = g.name.toLowerCase();
      return (
        lower.includes("adblock") ||
        lower.includes("广告") ||
        lower.includes("拦截")
      );
    });

    return fuzzy ? fuzzy.name : "REJECT";
  };

  const customMain = (config, profileName) => {
    if (__inCustomMain) return config;
    __inCustomMain = true;
    try {
      if (__origMain) {
        config = __origMain(config, profileName) || config;
      }

      config = config || {};
      config["rule-providers"] = config["rule-providers"] || {};
      config["rules"] = config["rules"] || [];

      config["rule-providers"]["ad_666os"] = {
        type: "http",
        behavior: "domain",
        format: "mrs",
        url: "https://github.com/666OS/rules/raw/release/mihomo/domain/Advertising.mrs",
        path: "./ruleset/ad_666os.mrs",
        interval: 86400,
      };

      config["rule-providers"]["ad_217heidai"] = {
        type: "http",
        behavior: "domain",
        format: "mrs",
        url: "https://raw.githubusercontent.com/217heidai/adblockfilters/main/rules/adblockmihomo.mrs",
        path: "./ruleset/adblockmihomo.mrs",
        interval: 86400,
      };

      const adTarget = resolveAdTarget(config);

      // 清理旧的同源规则（避免之前写死 REJECT 残留）
      config["rules"] = config["rules"].filter(
        (r) =>
          typeof r === "string" &&
          !r.startsWith("RULE-SET,ad_666os,") &&
          !r.startsWith("RULE-SET,ad_217heidai,")
      );

      const extraRules = [
        `RULE-SET,ad_666os,${adTarget}`,
        `RULE-SET,ad_217heidai,${adTarget}`,
      ];

      config["rules"] = [...extraRules, ...config["rules"]];

      return config;
    } finally {
      __inCustomMain = false;
    }
  };

  main = customMain;
})();
