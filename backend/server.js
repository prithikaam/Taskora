import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        message: "Welcome to Taskora Backend API!"
    });
});

app.get("/api/health", (req, res) => {
    res.json({
        status: "Success",
        message: "Taskora server is running!"
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Taskora Backend running at http://localhost:${PORT}`);
    });
};

startServer();