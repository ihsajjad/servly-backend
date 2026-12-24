import dotenv from "dotenv";
import mongoose from "mongoose";
import dns from "dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);
dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI!;
const DB_NAME = process.env.DB_NAME;

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI not defined");
}

const cached = ((global as any).mongoose ??= {
  conn: null,
  promise: null,
});

export async function dbConnect() {
  if (cached.conn && mongoose.connection.readyState === 1) {
    // console.log("DB connection was cached");
    return cached.conn;
  }

  if (!cached.promise) {
    console.log("Created new DB connection");
    cached.promise = mongoose
      .connect(MONGODB_URI, {
        dbName: DB_NAME,
        bufferCommands: false,
      })
      .catch((error) => {
        console.log("DB connection errors", error);
        cached.promise = null;
        cached.conn = null;
        throw error;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
