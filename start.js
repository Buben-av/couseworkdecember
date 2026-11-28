const os = require('os');
const { spawn } = require('child_process');

// ── Определяем есть ли VPN (Tailscale = диапазон 100.64–100.127.x.x) ──────────
function detectNetwork() {
  const all = Object.values(os.networkInterfaces())
    .flat()
    .filter(a => a && a.family === 'IPv4' && !a.internal);

  const isTailscale = ip => {
    const [a, b] = ip.split('.').map(Number);
    return a === 100 && b >= 64 && b <= 127;
  };

  const vpnOn = all.some(a => isTailscale(a.address));

  const wifiIp = all
    .filter(a => !isTailscale(a.address) && !a.address.startsWith('169.254.'))
    .sort((a, b) => {
      const rank = ip =>
        ip.startsWith('192.168.') ? 0 :
        ip.startsWith('10.')      ? 1 : 2;
      return rank(a.address) - rank(b.address);
    })[0]?.address ?? null;

  return { vpnOn, wifiIp };
}

// ── Запуск ────────────────────────────────────────────────────────────────────
const { vpnOn, wifiIp } = detectNetwork();

function run(args, env = {}) {
  spawn('npx', args, {
    stdio: 'inherit',
    shell: true,
    env: { ...process.env, ...env },
  }).on('exit', code => process.exit(code ?? 0));
}

if (vpnOn) {
  console.log('\n🔒 Tailscale активен → tunnel-режим\n');
  run(['expo', 'start', '--tunnel', '--clear']);
} else if (wifiIp) {
  console.log(`\n📶 VPN выключен → LAN (${wifiIp})\n`);
  run(['expo', 'start', '--lan', '--clear'], {
    REACT_NATIVE_PACKAGER_HOSTNAME: wifiIp,
  });
} else {
  console.warn('\n⚠️ IP не найден → tunnel-режим\n');
  run(['expo', 'start', '--tunnel', '--clear']);
}
