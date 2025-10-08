/* pages/api/vault/[id].js */
import clientPromise from '../../../lib/mongodb';
import jwt from 'jsonwebtoken';
import cookie from 'cookie';
import { ObjectId } from 'mongodb';

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

export default async function handler(req, res) {
  try {
    // 🔹 Parse token from cookies
    const cookies = cookie.parse(req.headers.cookie || '');
    const token = cookies.token;

    if (!token) {
      return res.status(401).json({ error: 'No authentication token found' });
    }

    // 🔹 Verify token
    let data;
    try {
      data = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    const client = await clientPromise;
    const db = client.db();
    const userId = data.uid;
    const { id } = req.query;

    if (!id || !ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid vault ID' });
    }

    // 🔹 PUT - Update vault entry
    if (req.method === 'PUT') {   
      const body = req.body;
      const result = await db
        .collection('vault')
        .updateOne({ _id: new ObjectId(id), userId }, { $set: body });

      if (result.modifiedCount === 0) {
        return res.status(404).json({ error: 'Vault item not found or unchanged' });
      }

      return res.json({ ok: true });
    }

    // 🔹 DELETE - Remove vault entry
    else if (req.method === 'DELETE') {
      const result = await db
        .collection('vault')
        .deleteOne({ _id: new ObjectId(id), userId });

      if (result.deletedCount === 0) {
        return res.status(404).json({ error: 'Vault item not found or unauthorized' });
      }

      return res.json({ ok: true });
    }

    // 🔹 Unsupported method
    else {
      return res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (err) {
    console.error('API Error:', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
