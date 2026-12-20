function applyMyCustom(config) {
  config['rule-providers'] = config['rule-providers'] || {};
  Object.assign(config['rule-providers'], {
    'Ad_666OS': {
      type: 'http',
      behavior: 'domain',
      format: 'mrs',
      url: 'https://github.com/666OS/rules/raw/release/mihomo/domain/Advertising.mrs',
      path: './rule_providers/Ad_666OS.mrs',
      interval: 86400
    },
    'Ad_217heidai': {
      type: 'http',
      behavior: 'domain',
      format: 'mrs',
      url: 'https://raw.githubusercontent.com/217heidai/adblockfilters/main/rules/adblockmihomo.mrs',
      path: './rule_providers/Ad_217heidai.mrs',
      interval: 86400
    }
  });

  const myRules = [
    'RULE-SET,Ad_666OS,REJECT',
    'RULE-SET,Ad_217heidai,REJECT',
  ];
  config['rules'] = [...myRules, ...(config['rules'] || [])];

  return config;
}
