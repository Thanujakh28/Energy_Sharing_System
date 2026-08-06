const User = require("../models/User");
const EnergyReading = require("../models/EnergyReading");
const Transaction = require("../models/Transaction");

const getDashboardStats = async (req, res) => {
    try {

        const producers = await User.countDocuments({
            role: "producer",
        });

        const consumers = await User.countDocuments({
            role: "consumer",
        });

        const totalEnergy = await EnergyReading.aggregate([
            {
                $group: {
                    _id: null,
                    energy: {
                        $sum: "$energy",
                    },
                },
            },
        ]);

        const transactions = await Transaction.countDocuments();

        res.json({
            producers,
            consumers,
            totalEnergy:
                totalEnergy.length > 0
                    ? totalEnergy[0].energy
                    : 0,
            transactions,
        });

    } catch (error) {

        res.status(500).json({
            message: error.message,
        });

    }
};

module.exports = {
    getDashboardStats,
};