import db from './index';
import path from 'path';
import fs from 'fs';

const seedPath = path.join(__dirname, 'seed.sql');
const seed = fs.readFileSync(seedPath, 'utf-8');

console.log('Running seed...');
db.exec(seed);
console.log('Seed completed successfully!');
console.log('Staffs:', db.prepare('SELECT id, name, email, priority, weight FROM staffs').all());
console.log('Settings:', db.prepare('SELECT * FROM settings').all());
