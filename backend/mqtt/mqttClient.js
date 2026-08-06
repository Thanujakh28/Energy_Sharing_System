const mqtt = require("mqtt");

const client = mqtt.connect(process.env.MQTT_BROKER);

client.on("connect", () => {
    console.log("✅ Connected to MQTT Broker");

    client.subscribe("houseA/#");
    client.subscribe("houseB/#");

    console.log("📡 Subscribed to houseA/# and houseB/#");
});



client.on("error", (err) => {
    console.log("❌ MQTT Error:", err.message);
});

module.exports = client;