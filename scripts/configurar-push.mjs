// Gera as chaves VAPID: a privada vai direto para os secrets (via gh), a pública para lembrete.json.
import {createECDH} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync} from 'node:fs';

const config = JSON.parse(readFileSync('lembrete.json', 'utf8'));
if (config.chavePublica && !process.argv.includes('--forcar')) {
  console.log('Já existe uma chave. Use --forcar para trocar (será preciso reinscrever os aparelhos).');
  process.exit(0);
}
const ecdh = createECDH('prime256v1');
ecdh.generateKeys();
const privada = Buffer.alloc(32);
const bruta = ecdh.getPrivateKey();
bruta.copy(privada, 32 - bruta.length);
execFileSync('gh', ['secret', 'set', 'VAPID_PRIVATE_KEY'], {input: privada.toString('base64url'), stdio: ['pipe', 'inherit', 'inherit']});
config.chavePublica = ecdh.getPublicKey().toString('base64url');
writeFileSync('lembrete.json', JSON.stringify(config, null, 2) + '\n');
console.log('Pronto. Faça commit e push de lembrete.json.');
