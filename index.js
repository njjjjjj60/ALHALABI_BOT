const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const readline = require('readline');
const pino = require('pino');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const question = (t) => new Promise(r => rl.question(t, r));
async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('auth');
  const sock = makeWASocket({ logger: pino({ level: 'silent' }), auth: state, printQRInTerminal: false, browser: ['ALHALABI', 'Chrome', '1.0'] });
  sock.ev.on('creds.update', saveCreds);
  if (!sock.authState.creds.registered) {
    const num = await question('اكتب رقمك بدون + مثال 249900000000: ');
    const code = await sock.requestPairingCode(num);
    console.log('كود الربط حقك هو: ' + code);
  }
  sock.ev.on('connection.update', async (u) => {
    if (u.connection === 'open') { console.log('تم الربط بنجاح'); rl.close(); }
  });
  sock.ev.on('messages.upsert', async ({ messages }) => {
    const m = messages[0];
    if (!m.message || m.key.fromMe) return;
    const text = m.message.conversation || m.message.extendedTextMessage?.text || '';
    if (text.toLowerCase() === 'هاي' || text.toLowerCase() === 'hi') {
      await sock.sendMessage(m.key.remoteJid, { text: 'هلا بيك في بوت الحلبي' });
    }
  });
}
start();
