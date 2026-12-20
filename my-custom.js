(() => {
  const __origMain = typeof main === "function" ? main : null;
  let __inCustomMain = false;

  const resolveAdGroup = (config) => {
    const groups = Array.isArray(config["proxy-groups"]) ? config["proxy-groups"] : [];
    const exact = groups.find((g) => g && g.name === "AdBlock");
    if (exact) return exact.name;

    const ci = groups.find(
      (g) => g && typeof g.name === "string" && g.name.toLowerCase() === "adblock"
    );
    if (ci) return ci.name;

    return "REJECT";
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

      config["rule-providers"]["custom_ad_666os"] = {
        type: "http",
        behavior: "domain",
        format: "mrs",
        url: "https://github.com/666OS/rules/raw/release/mihomo/domain/Advertising.mrs",
        path: "./ruleset/custom_ad_666os.mrs",
        interval: 86400,
      };

      config["rule-providers"]["custom_ad_217heidai"] = {
        type: "http",
        behavior: "domain",
        format: "mrs",
        url: "https://raw.githubusercontent.com/217heidai/adblockfilters/main/rules/adblockmihomo.mrs",
        path: "./ruleset/custom_ad_217heidai.mrs",
        interval: 86400,
      };

      const adGroup = resolveAdGroup(config);

      config["rules"] = config["rules"].filter(
        (r) =>
          typeof r === "string" &&
          !r.startsWith("RULE-SET,custom_ad_666os,") &&
          !r.startsWith("RULE-SET,custom_ad_217heidai,") &&
          !r.startsWith("RULE-SET,ad_666os,") &&
          !r.startsWith("RULE-SET,ad_217heidai,")
      );

      config["rules"] = [
        `RULE-SET,custom_ad_666os,${adGroup}`,
        `RULE-SET,custom_ad_217heidai,${adGroup}`,
        ...config["rules"],
      ];

      return config;
    } finally {
      __inCustomMain = false;
    }
  };

  main = customMain;
})();
