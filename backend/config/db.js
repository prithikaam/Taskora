import { connectDatabase } from '../src/config/db.js';

export default function connectDB(uri = process.env.MONGODB_URI) {
  return connectDatabase(uri);
}
