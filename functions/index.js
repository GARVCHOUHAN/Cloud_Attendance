import functions from 'firebase-functions';
import admin from 'firebase-admin';
import express from 'express';
import cors from 'cors';

admin.initializeApp();
const db = admin.firestore();

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

app.get('/', (req, res) => res.json({ ok: true, service: 'attendance-api' }));

app.post('/registerStudent', async (req, res) => {
  try {
    const { studentId, name, email } = req.body || {};
    if (!studentId || !name) return res.status(400).json({ error: 'studentId and name required' });
    await db.collection('students').doc(studentId).set({
      name, email: email || null, createdAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(500).json({ error: 'internal' }); }
});

app.post('/checkin', async (req, res) => {
  try {
    const { studentId } = req.body || {};
    if (!studentId) return res.status(400).json({ error: 'studentId required' });

    const sDoc = await db.collection('students').doc(studentId).get();
    if (!sDoc.exists) return res.status(404).json({ error: 'student not found' });

    const now = new Date();
    const pad = (n) => (n < 10 ? '0' + n : '' + n);
    const dateStr = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`;

    await db.collection('checkins').add({ studentId, date: dateStr, ts: admin.firestore.FieldValue.serverTimestamp() });
    res.json({ ok: true, date: dateStr });
  } catch (e) { console.error(e); res.status(500).json({ error: 'internal' }); }
});

app.get('/students', async (req, res) => {
  try {
    const snap = await db.collection('students').orderBy('createdAt', 'desc').get();
    const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json({ ok: true, data });
  } catch (e) { console.error(e); res.status(500).json({ error: 'internal' }); }
});

app.get('/report/daily', async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) return res.status(400).json({ error: 'date=YYYY-MM-DD required' });
    const snap = await db.collection('checkins').where('date', '==', date).get();
    const rows = snap.docs.map(d => d.data());
    const count = rows.length;
    const byStudent = {};
    for (const r of rows) byStudent[r.studentId] = (byStudent[r.studentId] || 0) + 1;
    res.json({ ok: true, date, count, rows, byStudent });
  } catch (e) { console.error(e); res.status(500).json({ error: 'internal' }); }
});

export const api = functions.https.onRequest(app);


// {
//   "firestore": {
//     "rules": "firestore.rules",
//     "indexes": "firestore.indexes.json"
//   },
//   "functions": {
//     "source": "functions",
//     "codebase": "default",
//     "ignore": [
//       "node_modules",
//       ".git",
//       "firebase-debug.log",
//       "firebase-debug.*.log",
//       "*.local"
//     ]
//   },
//   "hosting": {
//     "public": "frontend",
//     "ignore": [
//       "firebase.json",
//       "**/.*",
//       "**/node_modules/**"
//     ]
//   }
// }