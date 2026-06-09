import crypto from 'node:crypto';
const segredo = crypto.randomBytes(32).toString('hex');
console.log(segredo);
