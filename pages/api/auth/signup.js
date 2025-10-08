/* pages/api/auth/signup.js */
import clientPromise from '../../../lib/mongodb';
import bcrypt from 'bcryptjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { email, password, salt } = req.body;
  if (!email || !password || !salt) return res.status(400).json({ error: 'missing fields' });
  const client = await clientPromise;
  const db = client.db();
  const existing = await db.collection('users').findOne({ email });
  if (existing) return res.status(400).json({ error: 'user exists' });
  const hashed = await bcrypt.hash(password, 10);
  const user = { email, passwordHash: hashed, salt, createdAt: new Date() };
  await db.collection('users').insertOne(user);
  return res.json({ ok: true });
}
