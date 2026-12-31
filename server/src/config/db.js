const mongoose = require("mongoose");

const RETRY_MS = 60 * 1000;
let temporary = false;

const isTemporary = () => temporary;

// Exits once the real database is reachable, so the host restarts the server on it
const watchForRealDatabase = () => {
  const timer = setInterval(async () => {
    let probe;
    try {
      probe = mongoose.createConnection(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
      await probe.asPromise();
      console.log("The configured MongoDB is reachable again. Restarting to use it.");
      process.exit(1);
    } catch {
      await probe?.close().catch(() => {});
    }
  }, RETRY_MS);
  timer.unref();
};

// Keeps the hosted demo usable while MONGO_URI is missing or wrong.
// Everything stored here is lost on restart; the website shows a notice.
const connectTemporary = async () => {
  const { MongoMemoryServer } = require("mongodb-memory-server");
  const server = await MongoMemoryServer.create({
    instance: { dbName: "nagrik", storageEngine: "wiredTiger", args: ["--wiredTigerCacheSizeGB", "0.25"] },
  });
  await mongoose.disconnect();
  await mongoose.connect(server.getUri("nagrik"));
  temporary = true;
  console.warn("WARNING: using a TEMPORARY database. All data is lost on restart. Fix MONGO_URI to keep data.");
  if (process.env.MONGO_URI) watchForRealDatabase();
};

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    // RENDER is set by Render itself; TEMP_DB_FALLBACK=false switches the fallback off
    if (!process.env.RENDER || process.env.TEMP_DB_FALLBACK === "false") process.exit(1);
    try {
      await connectTemporary();
    } catch (fallbackError) {
      console.error(`Could not start the temporary database: ${fallbackError.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
module.exports.isTemporary = isTemporary;
