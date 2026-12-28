const EnergyReading = require("../models/EnergyReading");
const { getIO } = require("../socket/socket");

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

        // Push the newly saved reading to connected dashboards immediately.
        const io = getIO();
        if (io) {
            io.emit("energy:update", {
                house,
                type,
                reading: reading.toObject(),
            });
        }

        return reading;
    } catch (error) {
        console.error("❌ Error Saving Energy Reading:", error.message);
        throw error;
    }
};

module.exports = {
    saveEnergyReading,
};
