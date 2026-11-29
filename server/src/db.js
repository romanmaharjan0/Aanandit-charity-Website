import mongoose from 'mongoose';

let bucket;

export async function connectDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set. Copy server/.env.example to server/.env and fill it in.');
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'uploads' });
  return mongoose.connection;
}

// Uploaded images are stored inside MongoDB Atlas (GridFS), so the site works on
// hosts whose disk is wiped on every deploy and there is nothing extra to back up.
export function uploadsBucket() {
  if (!bucket) throw new Error('Database not connected');
  return bucket;
}
