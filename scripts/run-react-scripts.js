// Ejecuta react-scripts con --openssl-legacy-provider.
//
// Esta app usa create-react-app 4, que trabaja con webpack 4. webpack 4
// genera los hashes con MD4, un algoritmo que OpenSSL 3 (incluido en
// Node 17 y posteriores) deshabilita por defecto y que provoca el error
// ERR_OSSL_EVP_UNSUPPORTED al compilar.
//
// El flag tiene que estar presente cuando Node arranca, no basta con
// asignarlo a process.env en tiempo de ejecución, por eso react-scripts
// se lanza en un proceso hijo con NODE_OPTIONS ya definido.

const { spawnSync } = require('child_process');

const COMMANDS = ['start', 'build', 'test', 'eject'];
const FLAG = '--openssl-legacy-provider';

const command = process.argv[2];

if (!COMMANDS.includes(command)) {
  console.error(`Uso: node scripts/run-react-scripts.js <${COMMANDS.join('|')}>`);
  process.exit(1);
}

const currentOptions = process.env.NODE_OPTIONS || '';
const nodeOptions = currentOptions.split(/\s+/).includes(FLAG)
  ? currentOptions
  : `${currentOptions} ${FLAG}`.trim();

const args = [
  require.resolve(`react-scripts/scripts/${command}`),
  ...process.argv.slice(3),
];

const { status, signal } = spawnSync(process.execPath, args, {
  stdio: 'inherit',
  env: { ...process.env, NODE_OPTIONS: nodeOptions },
});

if (signal) {
  process.kill(process.pid, signal);
}

process.exit(status === null ? 1 : status);
