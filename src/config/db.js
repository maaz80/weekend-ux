import mongoose from "mongoose";

// Enable sanitizeFilter globally to prevent query selector injection (CVE-2026-125119 / CVE-2026-125120 defense-in-depth)
mongoose.set('sanitizeFilter', true);

const MONGO_URI = process.env.MONGO_URI;

let cached = global.mongoose;

if (!cached) {
     cached = global.mongoose = { conn: null, promise: null };
}

const connectDB = async () => {
     if (!MONGO_URI) {
          console.warn("MONGO_URI is not configured; skipping database connection for this build.");
          return null;
     }

     if (cached.conn) {
          return cached.conn;
     }

     if (!cached.promise) {
          const opts = {
               bufferCommands: false,
          };

          // Mask sensitive credentials in connection errors to prevent log exposure (CVE-2026-129930)
          const maskCredentials = (err) => {
               if (!err || !err.message) return err;
               const sanitized = err.message.replace(/mongodb(\+srv)?:\/\/[^@]+@/gi, "mongodb$1://<credentials_redacted>@");
               const sanitizedErr = new Error(sanitized);
               sanitizedErr.name = err.name || "MongoConnectionError";
               return sanitizedErr;
          };

          cached.promise = mongoose.connect(MONGO_URI, opts).then((mongooseInstance) => {
               console.log("MongoDB Connected");
               return mongooseInstance;
          }).catch((err) => {
               const safeErr = maskCredentials(err);
               console.error("MongoDB connection error:", safeErr.message);
               cached.promise = null;
               throw safeErr;
          });
     }

     try {
          cached.conn = await cached.promise;
     } catch (error) {
          cached.conn = null;
          throw new Error("Database connection failed");
     }

     return cached.conn;
};

export default connectDB;