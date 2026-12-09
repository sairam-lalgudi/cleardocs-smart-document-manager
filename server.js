const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const DB_FILE = path.join(DATA_DIR, 'store.json');
fs.mkdirSync(DATA_DIR, { recursive: true });

const seed = {
  templates: [
    { id: 'tpl-001', title: 'Equipment Inspection Record', department: 'Facilities', description: 'Routine inspection record for demonstration purposes.', fields: [
      { id: 'f1', label: 'Equipment ID', type: 'text', required: true },
      { id: 'f2', label: 'Inspection Date', type: 'date', required: true },
      { id: 'f3', label: 'Inspection Result', type: 'select', required: true, options: ['Pass', 'Needs attention', 'Fail'] },
      { id: 'f4', label: 'Comments', type: 'textarea', required: false }
    ], status: 'Approved', version: 2, owner: 'Demo User', reviewer: 'Quality Reviewer', approver: 'Process Owner', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'tpl-002', title: 'Training Attendance Log', department: 'Learning', description: 'Attendance record with reviewer sign-off.', fields: [
      { id: 'f5', label: 'Session Name', type: 'text', required: true },
      { id: 'f6', label: 'Session Date', type: 'date', required: true },
      { id: 'f7', label: 'Participant Count', type: 'number', required: true }
    ], status: 'Draft', version: 1, owner: 'Demo User', reviewer: '', approver: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
  ], audit: []
};
if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2));
function readDB() { return JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); }
function writeDB(db) { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); }
function audit(db, action, templateId, detail) { db.audit.unshift({ id: crypto.randomUUID(), action, templateId, detail, actor: 'Local Demo User', at: new Date().toISOString() }); }
function send(res, status, data, type = 'application/json; charset=utf-8') { res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(type.startsWith('application/json') ? JSON.stringify(data) : data); }
function readBody(req) { return new Promise((resolve, reject) => { let raw = ''; req.on('data', c => { raw += c; if (raw.length > 1e6) reject(new Error('Payload too large')); }); req.on('end', () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch { reject(new Error('Invalid JSON')); } }); }); }
function validFields(fields) { return Array.isArray(fields) && fields.length > 0 && fields.every(f => f && typeof f.label === 'string' && f.label.trim() && ['text','date','number','select','textarea'].includes(f.type)); }

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (url.pathname.startsWith('/api/')) {
    try {
      const db = readDB();
      if (req.method === 'GET' && url.pathname === '/api/health') return send(res, 200, { ok: true, name: 'Smart Document Template Manager' });
      if (req.method === 'GET' && url.pathname === '/api/templates') return send(res, 200, db.templates);
      if (req.method === 'GET' && url.pathname === '/api/audit') return send(res, 200, db.audit);
      if (req.method === 'POST' && url.pathname === '/api/templates') {
        const body = await readBody(req);
        if (!body.title?.trim() || !body.department?.trim() || !validFields(body.fields)) return send(res, 400, { error: 'Title, department and at least one valid field are required.' });
        const item = { id: `tpl-${crypto.randomUUID().slice(0,8)}`, title: body.title.trim(), department: body.department.trim(), description: (body.description || '').trim(), fields: body.fields.map(f => ({ id: crypto.randomUUID().slice(0,8), label: f.label.trim(), type: f.type, required: !!f.required, options: f.type === 'select' ? (f.options || []).filter(Boolean) : [] })), status: 'Draft', version: 1, owner: 'Local Demo User', reviewer: '', approver: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
        db.templates.unshift(item); audit(db, 'Template created', item.id, `${item.title} created as version 1`); writeDB(db); return send(res, 201, item);
      }
      const match = url.pathname.match(/^\/api\/templates\/([^/]+)(?:\/(submit|review|approve|revise))?$/);
      if (match && req.method === 'PATCH') {
        const item = db.templates.find(t => t.id === match[1]); if (!item) return send(res, 404, { error: 'Template not found.' });
        const action = match[2]; const body = await readBody(req);
        if (!action) {
          if (item.status !== 'Draft') return send(res, 409, { error: 'Only Draft templates can be edited. Create a revision first.' });
          if (!body.title?.trim() || !body.department?.trim() || !validFields(body.fields)) return send(res, 400, { error: 'Please complete the required template details.' });
          Object.assign(item, { title: body.title.trim(), department: body.department.trim(), description: (body.description || '').trim(), fields: body.fields, updatedAt: new Date().toISOString() });
          audit(db, 'Template updated', item.id, `Draft content updated`);
        } else if (action === 'submit') {
          if (item.status !== 'Draft') return send(res, 409, { error: 'Only Draft templates can be submitted for review.' });
          item.status = 'In Review'; item.reviewer = body.reviewer?.trim() || 'Reviewer pending'; audit(db, 'Submitted for review', item.id, `Assigned reviewer: ${item.reviewer}`);
        } else if (action === 'review') {
          if (item.status !== 'In Review') return send(res, 409, { error: 'Only templates In Review can be reviewed.' });
          if (body.decision === 'return') { item.status = 'Draft'; audit(db, 'Returned for changes', item.id, body.comment || 'Changes requested'); }
          else { item.status = 'Reviewed'; audit(db, 'Review completed', item.id, body.comment || 'Review completed'); }
        } else if (action === 'approve') {
          if (item.status !== 'Reviewed') return send(res, 409, { error: 'A template must be Reviewed before approval.' });
          item.status = 'Approved'; item.approver = body.approver?.trim() || 'Approver pending'; audit(db, 'Template approved', item.id, `Approved by ${item.approver}`);
        } else if (action === 'revise') {
          if (item.status !== 'Approved') return send(res, 409, { error: 'Only Approved templates can be revised.' });
          item.version += 1; item.status = 'Draft'; item.reviewer = ''; item.approver = ''; audit(db, 'New revision created', item.id, `Version ${item.version} opened as Draft`);
        }
        item.updatedAt = new Date().toISOString(); writeDB(db); return send(res, 200, item);
      }
      if (req.method === 'DELETE' && match && !match[2]) {
        const index = db.templates.findIndex(t => t.id === match[1]); if (index < 0) return send(res, 404, { error: 'Template not found.' });
        const [removed] = db.templates.splice(index, 1); audit(db, 'Template deleted', removed.id, removed.title); writeDB(db); return send(res, 200, { ok: true });
      }
      return send(res, 404, { error: 'API route not found.' });
    } catch (e) { return send(res, 400, { error: e.message || 'Request failed.' }); }
  }
  const requested = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
  const file = path.normalize(path.join(ROOT, 'public', requested));
  if (!file.startsWith(path.join(ROOT, 'public'))) return send(res, 403, 'Forbidden', 'text/plain');
  fs.readFile(file, (err, data) => { if (err) return send(res, 404, 'Not found', 'text/plain'); const ext = path.extname(file); const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8' }; send(res, 200, data, types[ext] || 'application/octet-stream'); });
});
server.listen(PORT, () => console.log(`Smart Document Template Manager running at http://localhost:${PORT}`));
