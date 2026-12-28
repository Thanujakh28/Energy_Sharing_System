const User = require("../models/User");
const EnergyReading = require("../models/EnergyReading");
const Transaction = require("../models/Transaction");

const getDashboardStats = async (req, res) => {
  try {
    const [producers, consumers, totalEnergy, transactions] = await Promise.all([
      User.countDocuments({ role: "producer" }),
      User.countDocuments({ role: "consumer" }),
      EnergyReading.aggregate([{ $group: { _id: null, energy: { $sum: "$energy" } } }]),
      Transaction.countDocuments(),
    ]);

    res.json({
      producers,
      consumers,
      totalEnergy: totalEnergy[0]?.energy || 0,
      transactions,
      blockchainHealthy: true,
      mqtt: "Connected",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboardStats };
