import { MongoClient, ServerApiVersion } from "mongodb"

const uri = process.env.MONGODB_URI

if (!uri) {
  throw new Error("MONGODB_URI is not set")
}

const options = {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
}

let client: MongoClient

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined
}

if (process.env.NODE_ENV === "development") {
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri, options)
    global._mongoClientPromise = client.connect()
  }
} else {
  client = new MongoClient(uri, options)
  global._mongoClientPromise = client.connect()
}

const clientPromise = global._mongoClientPromise as Promise<MongoClient>

export async function getMongoDb() {
  const mongoClient = await clientPromise
  const dbName = process.env.MONGODB_DB || "facewashfox"
  return mongoClient.db(dbName)
}
