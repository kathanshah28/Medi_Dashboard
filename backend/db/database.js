import dns from "dns";
import mongoose from "mongoose";
import { DB_NAME } from "../constants/constants.js";

let connectionPromise = null;

const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }
    if (connectionPromise) {
        return connectionPromise;
    }

    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI environment variable is not defined.");
        }

        // Windows/Node c-ares can default to loopback (127.0.0.1), causing querySrv ECONNREFUSED on mongodb+srv://
        const dnsServers = dns.getServers();
        if (dnsServers.length === 0 || dnsServers.every((s) => s === "127.0.0.1" || s === "::1")) {
            dns.setServers(["8.8.8.8", "1.1.1.1"]);
        }

        connectionPromise = mongoose.connect(process.env.MONGODB_URI, {
            dbName: DB_NAME,
        });
        const connectionInstance = await connectionPromise;
        console.log(`MongoDB connected! DB HOST: ${connectionInstance.connection.host}`);
        return connectionInstance;
    } catch (error) {
        connectionPromise = null;
        console.log("connection to mongoDb atlas database failed.", error);
        if (process.env.VERCEL) {
            throw error;
        }
        process.exit(1);
    }
}

export { connectDB }
