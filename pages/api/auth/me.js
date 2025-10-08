/* pages/api/auth/me.js */
import clientPromise from '../../../lib/mongodb';
import jwt from 'jsonwebtoken';
import { ObjectId } from 'mongodb';
import cookie from 'cookie';

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

export default async function handler(req, res) {
  try {
    // Parse cookies and extract token
    const cookies = cookie.parse(req.headers.cookie || '');
    const token = cookies.token;

    if (!token) {
      console.log('❌ No token found in cookies');
      return res.status(401).json({ error: 'No token provided' });
    }

    // Verify the JWT
    const data = jwt.verify(token, JWT_SECRET);
    console.log('✅ JWT verified:', data);

    // Validate UID format
    if (!ObjectId.isValid(data.uid)) {
      console.log('❌ Invalid ObjectId format:', data.uid);
      return res.status(401).json({ error: 'Invalid user ID format' });
    }

    // Connect to MongoDB
    const client = await clientPromise;
    const db = client.db();

    // Find the user in the database
    const user = await db.collection('users').findOne(
      { _id: new ObjectId(data.uid) },
      { projection: { passwordHash: 0 } }
    );

    if (!user) {
      console.log('❌ User not found for ID:', data.uid);
      return res.status(401).json({ error: 'User not found' });
    }

    console.log('✅ User found:', user.email);
    return res.json({
      email: user.email,
      salt: user.salt,
      id: user._id,
    });

  } catch (err) {
    console.error('🔥 Auth check failed:', err.message);
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}
