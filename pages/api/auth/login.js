/* pages/api/auth/login.js */
import clientPromise from '../../../lib/mongodb';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cookie from 'cookie';

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'missing' });
  const client = await clientPromise;
  const db = client.db();
  const user = await db.collection('users').findOne({ email });
  if (!user) return res.status(401).json({ error: 'invalid' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'invalid' });
  const token = jwt.sign({ uid: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.setHeader('Set-Cookie', cookie.serialize('token', token, {
    httpOnly: true,
    path: '/',
    maxAge: 60*60*24*7
  }));
  return res.json({ ok: true });
}
