// Creates data/admin.json with a scrypt-hashed password (no database used).
// Run directly with: node init-admin.js [email] [password]
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const ADMIN_FILE = path.join(DATA_DIR, 'admin.json');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function main() {
  const email = (process.argv[2] || process.env.ADMIN_EMAIL || 'admin@balajipetshop.com').trim().toLowerCase();
  const password = process.argv[3] || process.env.ADMIN_PASSWORD || 'BalajiAdmin@2026';

  if (fs.existsSync(ADMIN_FILE) && !process.argv.includes('--force')) {
    console.log('data/admin.json already exists. Pass --force to overwrite.');
    return;
  }

  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const { salt, hash } = hashPassword(password);
  const record = {
    email,
    algorithm: 'scrypt',
    keyLength: 64,
    passwordSalt: salt,
    passwordHash: hash,
    tokenVersion: 1,
    updatedAt: new Date().toISOString()
  };

  fs.writeFileSync(ADMIN_FILE, JSON.stringify(record, null, 2), 'utf8');
  console.log('Created data/admin.json for', email, '(password stored as salted scrypt hash).');
}

if (require.main === module) main();
module.exports = { hashPassword };
