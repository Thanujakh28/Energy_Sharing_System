const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const testRoutes = require("./routes/testRoutes");
const energyRoutes = require("./routes/energyRoutes");
const adminRoutes = require("./routes/adminRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const startMQTTHandler = require("./mqtt/mqttHandler");
const { initSocket } = require("./socket/socket");
const blockchain = require("./blockchain/blockchain");

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/energy", energyRoutes);
app.use("/api/test", testRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/admin", adminRoutes);

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    service: "Smart Resource Equity Grid Backend",
  });
});

const io = new Server(server, {
  cors: {
    origin: true,
    credentials: true,
  },
});

initSocket(io);

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();

    const chainCheck = await blockchain.diagnoseChain();
    if (!chainCheck.valid) {
      throw new Error(
        `Ledger integrity check failed at block ${chainCheck.index}: ${chainCheck.reason}`
      );
    }

    startMQTTHandler();

    server.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📡 MQTT broker: ${process.env.MQTT_BROKER || "mqtt://localhost:1883"}`);
    });
  } catch (error) {
    console.error("❌ Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
