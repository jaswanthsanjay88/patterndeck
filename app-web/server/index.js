import express from 'express';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { seedScreens, seedFlows, FILTER_OPTIONS } from './seed.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, 'data');
const DB_FILE = join(DATA_DIR, 'db.json');
if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });

function loadDB() {
  if (existsSync(DB_FILE)) { try { return JSON.parse(readFileSync(DB_FILE, 'utf8')); } catch { /* reseed */ } }
  const db = { screens: seedScreens, flows: seedFlows, users: [{ id: 'u_demo', name: 'Demo User', email: 'demo@screenvault.app', passHash: hash('Demo123!') }], collections: [], tokens: {} };
  saveDB(db); return db;
}
function saveDB(db) { writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); }
let db = loadDB();

const app = express();
app.use(express.json({ limit: '2mb' }));

const uid = (p) => p + Math.random().toString(36).slice(2, 9);
const hash = (s) => crypto.createHash('sha256').update(s).digest('hex');

function auth(req, res, next) {
  const t = (req.headers.authorization || '').replace('Bearer ', '');
  const userId = db.tokens[t];
  if (!userId) return res.status(401).json({ error: 'Sign in required' });
  req.user = db.users.find(u => u.id === userId);
  if (!req.user) return res.status(401).json({ error: 'User not found' });
  next();
}
const pub = (u) => ({ id: u.id, name: u.name, email: u.email });

app.get('/api/filters', (_req, res) => res.json(FILTER_OPTIONS));
app.get('/api/screens', (_req, res) => res.json(db.screens));
app.get('/api/flows', (_req, res) => res.json(db.flows));

app.post('/api/auth/signup', (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password || password.length < 6) return res.status(400).json({ error: 'Name, email and a 6+ character password are required.' });
  if (db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) return res.status(409).json({ error: 'An account with that email already exists.' });
  const user = { id: uid('u_'), name, email, passHash: hash(password) };
  db.users.push(user);
  const token = crypto.randomBytes(24).toString('hex');
  db.tokens[token] = user.id; saveDB(db);
  res.status(201).json({ token, user: pub(user) });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const user = db.users.find(u => u.email.toLowerCase() === (email || '').toLowerCase());
  if (!user || user.passHash !== hash(password || '')) return res.status(401).json({ error: 'Invalid email or password.' });
  const token = crypto.randomBytes(24).toString('hex');
  db.tokens[token] = user.id; saveDB(db);
  res.json({ token, user: pub(user) });
});

app.get('/api/auth/me', auth, (req, res) => res.json({ user: pub(req.user) }));

app.get('/api/collections', auth, (req, res) => res.json(db.collections.filter(c => c.userId === req.user.id)));
app.post('/api/collections', auth, (req, res) => {
  const name = (req.body.name || '').trim();
  if (!name) return res.status(400).json({ error: 'Collection name is required.' });
  const c = { id: uid('c_'), userId: req.user.id, name, items: [], createdAt: new Date().toISOString() };
  db.collections.push(c); saveDB(db); res.status(201).json(c);
});
app.delete('/api/collections/:id', auth, (req, res) => {
  const i = db.collections.findIndex(c => c.id === req.params.id && c.userId === req.user.id);
  if (i < 0) return res.status(404).json({ error: 'Collection not found.' });
  db.collections.splice(i, 1); saveDB(db); res.json({ ok: true });
});
app.post('/api/collections/:id/items', auth, (req, res) => {
  const c = db.collections.find(x => x.id === req.params.id && x.userId === req.user.id);
  if (!c) return res.status(404).json({ error: 'Collection not found.' });
  const { kind, itemId } = req.body || {};
  if (!['screen','flow'].includes(kind) || !itemId) return res.status(400).json({ error: 'kind and itemId are required.' });
  if (!c.items.some(i => i.kind === kind && i.itemId === itemId)) c.items.push({ kind, itemId });
  saveDB(db); res.json(c);
});
app.delete('/api/collections/:id/items', auth, (req, res) => {
  const c = db.collections.find(x => x.id === req.params.id && x.userId === req.user.id);
  if (!c) return res.status(404).json({ error: 'Collection not found.' });
  const { kind, itemId } = req.body || {};
  c.items = c.items.filter(i => !(i.kind === kind && i.itemId === itemId));
  saveDB(db); res.json(c);
});

app.post('/api/screens', auth, (req, res) => {
  const b = req.body || {};
  const required = ['appName','title','platform','category','type','pattern','headline','sub','cta'];
  if (required.some(k => !b[k])) return res.status(400).json({ error: 'Missing required fields: ' + required.filter(k => !b[k]).join(', ') });
  const s = { id: uid('s_'), appName: b.appName, title: b.title, platform: b.platform, category: b.category, type: b.type, pattern: b.pattern, variant: b.variant || 'split', accent: b.accent || '#4F46E5', headline: b.headline, sub: b.sub, cta: b.cta, tags: Array.isArray(b.tags) ? b.tags : [], notes: b.notes || '' };
  db.screens.unshift(s); saveDB(db); res.status(201).json(s);
});

app.post('/api/flows', auth, (req, res) => {
  const b = req.body || {};
  if (!b.title || !b.appName || !Array.isArray(b.steps) || b.steps.length < 2) return res.status(400).json({ error: 'Title, app name and at least 2 steps are required.' });
  const steps = b.steps.filter(s => db.screens.some(x => x.id === s.screenId)).map(s => ({ screenId: s.screenId, label: s.label || 'Step' }));
  if (steps.length < 2) return res.status(400).json({ error: 'Steps must reference existing screens.' });
  const f = { id: uid('f_'), title: b.title, appName: b.appName, platform: b.platform || 'iOS', category: b.category || 'SaaS', type: b.type || 'Onboarding', pattern: b.pattern || 'Split Screen', accent: b.accent || '#4F46E5', description: b.description || '', tags: Array.isArray(b.tags) ? b.tags : [], steps };
  db.flows.unshift(f); saveDB(db); res.status(201).json(f);
});

const dist = join(__dirname, '..', 'dist');
app.use(express.static(dist));
app.get('*', (_req, res) => res.sendFile(join(dist, 'index.html')));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`ScreenVault API on http://localhost:${PORT}`));
