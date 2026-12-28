const mqtt = require("mqtt");

const client = mqtt.connect(process.env.MQTT_BROKER, {
  reconnectPeriod: 2000,
  connectTimeout: 10000,
  keepalive: 120,
  clean: true,
  clientId: `energy-backend-${process.pid}`,
});

client.on("connect", () => {
  console.log("✅ Connected to MQTT Broker");

  client.subscribe("houseA/#");
  client.subscribe("houseB/#");

  console.log("📡 Subscribed to houseA/# and houseB/#");
});

client.on("reconnect", () => {
  console.log("🔄 MQTT reconnecting...");
});

client.on("offline", () => {
  console.log("⚠️ MQTT offline - will retry automatically");
});

client.on("close", () => {
  console.log("⚠️ MQTT connection closed");
});

client.on("error", (err) => {
  console.log("❌ MQTT Error:", err.message);
});

module.exports = client;
