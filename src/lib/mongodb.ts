import { Db, MongoClient } from "mongodb";

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
  // eslint-disable-next-line no-var
  var _mongoIndexesReady: boolean | undefined;
}

const DB_NAME = process.env.MONGODB_DB || "pablomiguel_ilustra";

export function isMongoConfigured(): boolean {
  const uri = process.env.MONGODB_URI?.trim();
  return Boolean(
    uri &&
      !uri.includes("USUARIO:PASSWORD") &&
      (uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://"))
  );
}

export async function getDb(): Promise<Db | null> {
  if (!isMongoConfigured()) {
    return null;
  }

  const uri = process.env.MONGODB_URI!.trim();

  if (!global._mongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 5000,
    });
    global._mongoClientPromise = client.connect();
  }

  const client = await global._mongoClientPromise;
  const db = client.db(DB_NAME);

  if (!global._mongoIndexesReady) {
    global._mongoIndexesReady = true;
    void ensureIndexes(db).catch(() => {
      global._mongoIndexesReady = false;
    });
  }

  return db;
}

async function ensureIndexes(db: Db) {
  await Promise.all([
    db.collection("page_views").createIndex({ createdAt: -1 }),
    db.collection("page_views").createIndex({ path: 1, createdAt: -1 }),
    db.collection("page_views").createIndex({ artworkId: 1, createdAt: -1 }),
    db.collection("quotes").createIndex({ createdAt: -1 }),
    db.collection("quotes").createIndex({ status: 1, createdAt: -1 }),
    db.collection("subscribers").createIndex({ email: 1, source: 1 }, { unique: true }),
    db.collection("subscribers").createIndex({ createdAt: -1 }),
    db.collection("content_items").createIndex({ id: 1 }, { unique: true }),
    db.collection("content_items").createIndex({ section: 1, order: 1 }),
  ]);
}
