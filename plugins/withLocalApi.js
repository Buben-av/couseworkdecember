const fs = require('node:fs');
const path = require('node:path');
const { withAndroidManifest, withDangerousMod, AndroidConfig } = require('@expo/config-plugins');
const lan = require('../lan-service.json');

function writePolicy(androidRoot) {
  const hosts = new Set([lan.hostname + '.local']);
  const explicit = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
  if (explicit) {
    const url = new URL(explicit);
    if (url.protocol === 'http:') hosts.add(url.hostname);
  }
  const domains = [...hosts].map(h => '    <domain includeSubdomains="false">' + h + '</domain>').join('\n');
  for (const variant of ['main', 'debug', 'debugOptimized']) {
    const dir = path.join(androidRoot, 'app/src', variant, 'res/xml');
    fs.mkdirSync(dir, { recursive: true });
    const policy = variant === 'main'
      ? '  <domain-config cleartextTrafficPermitted="true">\n' + domains + '\n  </domain-config>'
      : '  <base-config cleartextTrafficPermitted="true" />';
    fs.writeFileSync(path.join(dir, 'travelby_network.xml'),
      '<network-security-config>\n' + policy + '\n</network-security-config>\n');
  }
}

module.exports = function withLocalApi(config) {
  config = withAndroidManifest(config, mod => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults);
    app.$['android:networkSecurityConfig'] = '@xml/travelby_network';
    return mod;
  });
  return withDangerousMod(config, ['android', mod => {
    writePolicy(mod.modRequest.platformProjectRoot);
    return mod;
  }]);
};
module.exports.writePolicy = writePolicy;
