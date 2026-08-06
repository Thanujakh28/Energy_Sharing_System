const client = require("./mqttClient");
const { saveEnergyReading } = require("../services/energyService");
const {
    createEnergyTransaction,
} = require("../services/transactionService");
const startMQTTHandler = () => {
    client.on("message", async (topic, message) => {
        let data;

    try {
        data = JSON.parse(message.toString());
    } catch (error) {
        console.error("❌ Invalid MQTT JSON:", message.toString());
        return;
    }

        console.log(`📨 ${topic}: ${JSON.stringify(data)}`);

        switch (topic) {
            case "houseA/solar":
    await saveEnergyReading(
        "HouseA",
        "solar",
        data.voltage,
        data.current,
        data.power,
        data.energy
    );
    break;

            case "houseA/load":
    await saveEnergyReading(
        "HouseA",
        "load",
        data.voltage,
        data.current,
        data.power,
        data.energy
    );
    break;

            case "houseA/surplus":
                console.log("Surplus:", data);
                break;

            case "houseB/load":
    await saveEnergyReading(
        "HouseB",
        "load",
        data.voltage,
        data.current,
        data.power,
        data.energy
    );
    break;

            case "houseB/source":
                console.log("House B Source:", data);
                break;

            case "houseB/relay":
                console.log("Relay Status:", data);
                break;

            default:
                console.log("Unknown Topic");
        }
    });
};

module.exports = startMQTTHandler;