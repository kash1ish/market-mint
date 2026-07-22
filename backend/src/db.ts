import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let memoryServer: MongoMemoryServer | undefined;

export async function connectMongo() {
  let uri = process.env.MONGO_URI?.trim();
  if (!uri) {
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log("using in-memory mongo (set MONGO_URI for a persistent database)");
  }

  try {
    await mongoose.connect(uri);
  } catch (err) {
    if (memoryServer) throw err;

    console.log("local mongo unavailable, starting in-memory database");
    memoryServer = await MongoMemoryServer.create();
    await mongoose.connect(memoryServer.getUri());
  }

  console.log("mongo connected");
}
