import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawn } from 'child_process';

// Store MongoDB data outside OneDrive to prevent cloud-sync file locks on WiredTiger checkpoints
const defaultDbPath = path.join(os.homedir(), '.bloom-bliss-mongodb');
const dbPath = process.env.MONGO_DB_PATH || defaultDbPath;

if (!fs.existsSync(dbPath)) {
  fs.mkdirSync(dbPath, { recursive: true });
}

console.log(`Starting local MongoDB with dbPath: ${dbPath}`);

const child = spawn(
  'mongod',
  [
    '--dbpath',
    dbPath,
    '--port',
    '27017',
    '--bind_ip',
    '127.0.0.1',
    '--setParameter',
    'diagnosticDataCollectionEnabled=false',
  ],
  { stdio: 'inherit' }
);

child.on('error', (err) => {
  console.error('Failed to launch mongod:', err.message);
  process.exit(1);
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
