const EnergyReading = require("../models/EnergyReading");

const saveEnergyReading = async (
    house,
    type,
    voltage,
    current,
    power,
    energy = 0
) => {
    try {
        const reading = await EnergyReading.create({
            house,
            type,
            voltage,
            current,
            power,
            energy,
        });

        console.log(`✅ ${house} ${type} reading saved`);
        const { getIO } = require("../socket/socket");
        return reading;
    } catch (error) {
        console.error("❌ Error Saving Energy Reading:", error.message);
    }
};

module.exports = {
    saveEnergyReading,
};