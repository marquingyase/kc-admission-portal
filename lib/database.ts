import { MongoClient } from "mongodb";

export const connectDatabase = () => {
    const client = new MongoClient(process.env.MONGODB_URI!);
    const db = client.db();
    return db;
};