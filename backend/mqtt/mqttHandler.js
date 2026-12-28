const client = require("./mqttClient");
const { saveEnergyReading } = require("../services/energyService");
const { createIfStateChanged } = require("../services/transactionService");
const { getIO } = require("../socket/socket");

let latestHouseBLoad = {
  energy: 0,
  power: 0,
  voltage: 0,
  current: 0,
};

async function processHouseBState(data) {
  const source = data.source || (data.relay === "ON" ? "Solar" : data.relay === "OFF" ? "Government" : null);
  if (!source) return;

  const io = getIO();
  if (io) {
    io.emit("house:status", {
      house: "HouseB",
      source,
      relay: data.relay ?? null,
      lastSeen: new Date().toISOString(),
    });
  }

  const result = await createIfStateChanged({
    producer: "HouseA",
    consumer: "HouseB",
    energy: Number(latestHouseBLoad.energy || latestHouseBLoad.power || 0),
    source,
    relayStatus: data.relay,
  });

  if (result) {
    console.log(
      `⚡ Energy exchange recorded: HouseA -> HouseB | ${source} | ${result.transaction.energy} Wh`
    );
  }
}

let messageQueue = Promise.resolve();

async function handleMessage(topic, message) {
    let data;

    try {
      data = JSON.parse(message.toString());
    } catch (error) {
      console.error("❌ Invalid MQTT JSON:", message.toString());
      return;
    }

    console.log(`📨 ${topic}: ${JSON.stringify(data)}`);

    try {
      switch (topic) {
        case "houseA/solar":
          await saveEnergyReading("HouseA", "solar", data.voltage, data.current, data.power, data.energy);
          break;

        case "houseA/load":
          await saveEnergyReading("HouseA", "load", data.voltage, data.current, data.power, data.energy);
          break;

        case "houseA/surplus":
          console.log("☀️ House A surplus:", data);
          break;

        case "houseB/load":
          latestHouseBLoad = {
            voltage: Number(data.voltage || 0),
            current: Number(data.current || 0),
            power: Number(data.power || 0),
            energy: Number(data.energy || 0),
          };

          await saveEnergyReading("HouseB", "load", data.voltage, data.current, data.power, data.energy);
          break;

        case "houseB/source":
          console.log("🏠 House B Source:", data);
          await processHouseBState(data);
          break;

        case "houseB/relay":
          console.log("🔌 Relay Status:", data);
          await processHouseBState(data);
          break;

        default:
          console.log("Unknown Topic:", topic);
      }
    } catch (error) {
      console.error(`❌ MQTT handler error for ${topic}:`, error.message);
    }
}

// Attach the listener as soon as this module loads. The MQTT client connects
// on require, so waiting until the HTTP server starts would drop any messages
// published in between.
client.on("message", (topic, message) => {
  // Process one message at a time. Concurrent handling could otherwise let
  // two messages read the same "latest" transaction and both create one.
  messageQueue = messageQueue
    .then(() => handleMessage(topic, message))
    .catch((error) => console.error("❌ MQTT handler error:", error.message));
});

const startMQTTHandler = () => {
  console.log("📥 MQTT message handler ready");
};

module.exports = startMQTTHandler;
