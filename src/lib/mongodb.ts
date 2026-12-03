import mongoose from "mongoose";

interface GlobalWithMongoose {
  mongoose?: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose | null> | null;
  };
}

declare const global: GlobalWithMongoose;

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/creative_tanks";

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export async function connectToDatabase(): Promise<typeof mongoose | null> {
  if (cached?.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }
  if (cached?.conn && mongoose.connection.readyState !== 1) {
    cached.conn = null;
    cached.promise = null;
  }

  const rawUri = (process.env.MONGODB_URI || "").trim().replace(/^["']|["']$/g, "");
  const uri = rawUri || MONGODB_URI;

  if (!rawUri) {
    console.error("❌ MONGODB_URI environment variable is not set.");
  }

  if (!cached?.promise) {
    const opts: mongoose.ConnectOptions = {
      dbName: (process.env.MONGODB_DB || "creative_tanks").trim(),
      bufferCommands: false,
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      socketTimeoutMS: 30000,
      maxPoolSize: 10,
      minPoolSize: 0,
      maxIdleTimeMS: 60000,
    };

    cached!.promise = mongoose
      .connect(uri, opts)
      .then((m) => {
        return m;
      })
      .catch((err) => {
        console.warn("⚠️ MongoDB Atlas connection notice:", err.message);
        cached!.promise = null;
        return null;
      });
  }

  try {
    cached!.conn = await cached!.promise;
  } catch (e) {
    cached!.promise = null;
    return null;
  }

  return cached?.conn || null;
}

export function isDbConnected(): boolean {
  return mongoose.connection.readyState === 1;
}
