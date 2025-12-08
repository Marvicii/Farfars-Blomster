import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import { Client } from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const Port = process.env.PORT || 5038;
const origin = process.env.CORS_ORIGIN || 'http://localhost:5173';

app.use(cookieParser());
app.use(cors({
    origin: origin,
    credentials: true,
    methods: ['GET','POST','PUT','DELETE','OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());

// Example: app.use("/api/products", productsController);

async function startServer() {
    try {
        const client = new Client(); // uses .env automatically
        await client.connect();
        console.log('Connected to PostgreSQL');

        app.listen(Port, () => {
            console.log(`Server running on port ${Port}`);
        });
    } catch (err){
        console.error("Failed to start server:", err);
        process.exit(1);
    }
}

startServer();

export { app };
