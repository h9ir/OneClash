const __origMain = main;
function main(config, profileName) {
  config = __origMain(config, profileName) || config;

  config["rule-providers"] = config["rule-providers"] || {};
  config["rules"] = config["rules"] || [];

  // 注入两个远程 .mrs 去广告规则集
  config["rule-providers"]["ad_666os"] = {
    type: "http",
    behavior: "domain",
    format: "mrs",
    url: "https://github.com/666OS/rules/raw/release/mihomo/domain/Advertising.mrs",
    path: "./ruleset/ad_666os.mrs",
    interval: 86400
  };

  config["rule-providers"]["ad_217heidai"] = {
    type: "http",
    behavior: "domain",
    format: "mrs",
    url: "https://raw.githubusercontent.com/217heidai/adblockfilters/main/rules/adblockmihomo.mrs",
    path: "./ruleset/adblockmihomo.mrs",
    interval: 86400
  };

  // 插入到 rules 最顶部（自动去重）
  const extraRules = [
    "RULE-SET,ad_666os,REJECT",
    "RULE-SET,ad_217heidai,REJECT"
  ];
  const existing = new Set(config["rules"]);
  config["rules"] = [...extraRules.filter((r) => !existing.has(r)), ...config["rules"]];

  return config;
}
