const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const testRoutes = require("./routes/testRoutes");
const energyRoutes = require("./routes/energyRoutes");
const mqttClient = require("./mqtt/mqttClient");
const startMQTTHandler = require("./mqtt/mqttHandler");
const adminRoutes = require("./routes/adminRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
dotenv.config();

connectDB();
startMQTTHandler();
const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/energy", energyRoutes);
app.use("/api/test", testRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/admin", adminRoutes);
app.get("/", (req, res) => {
    res.send("Smart Resource Equity Grid Backend is Running...");
});

const PORT = process.env.PORT || 5000;

const http = require("http");
const { Server } = require("socket.io");
const { initSocket } = require("./socket/socket");

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
    },
});

initSocket(io);

server.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});