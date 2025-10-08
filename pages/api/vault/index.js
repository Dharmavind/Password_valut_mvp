/* pages/api/vault/index.js */
import clientPromise from '../../../lib/mongodb';
import jwt from 'jsonwebtoken';
import cookie from 'cookie';
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';
import { ObjectId } from 'mongodb';

export default async function handler(req, res) {
  const cookies = cookie.parse(req.headers.cookie || '');
  const token = cookies.token;
  if (!token) return res.status(401).json({ error: 'no token' });
  let data;
  try {
    data = jwt.verify(token, JWT_SECRET);
  } catch (e) {
    return res.status(401).json({ error: 'invalid' });
  }
  const client = await clientPromise;
  const db = client.db();
  const userId = data.uid;
  if (req.method === 'GET') {
    const items = await db.collection('vault').find({ userId }).sort({ createdAt: -1 }).toArray();
    return res.json({ items });
  } else if (req.method === 'POST') {
    const body = req.body;
    // store ciphertext and iv, title can be ciphertext too
    await db.collection('vault').insertOne({ userId, ...body, createdAt: new Date() });
    return res.json({ ok: true });
  } else {
    return res.status(405).end();
  }
}
