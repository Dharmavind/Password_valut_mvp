/** lib/mongodb.js */
import { MongoClient } from 'mongodb';

const uri = process.env.MONGO_URI;
let client;
let clientPromise;

if (!uri) {
  throw new Error('Please add MONGODB_URI to .env.local');
}
console.log("uri", uri);
console.log("process.env.NODE_ENV", process.env.NODE_ENV);
if (process.env.NODE_ENV === 'development') {
  // In dev use a global variable so hot-reload won't create multiple clients
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  client = new MongoClient(uri);
  clientPromise = client.connect();
}

export default clientPromise;
