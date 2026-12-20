// my-custom.js
// 这里专门存放你的自定义修改，原作者怎么更新都不会影响到这里
const ruleProviderCommonDomain = {
  type: 'http',
  behavior: 'domain',
  format: 'mrs',
  interval: 86400,
};

function applyMyCustom(config) {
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

  config['rules'].unshift(
    'RULE-SET,Advertising,AdBlock',
    'RULE-SET,217heidai,AdBlock'
  );

  return config;
}
