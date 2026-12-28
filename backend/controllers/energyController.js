const EnergyReading = require("../models/EnergyReading");

const roleHouse = (role) => {
  if (role === "producer") return "HouseA";
  if (role === "consumer") return "HouseB";
  return null;
};

const allowedFilter = (req) => {
  if (req.user.role === "admin") {
    return req.query.house ? { house: req.query.house } : {};
  }
  return { house: roleHouse(req.user.role) };
};

const saveReading = async (req, res) => {
  try {
    const { house, type, voltage, current, power, energy } = req.body;
    const internalHouse = house || roleHouse(req.user.role);

    if (!internalHouse || !type || voltage === undefined || current === undefined || power === undefined) {
      return res.status(400).json({ message: "house, type, voltage, current and power are required" });
    }

    if (req.user.role !== "admin" && internalHouse !== roleHouse(req.user.role)) {
      return res.status(403).json({ message: "You cannot write readings for this energy profile" });
    }

    const reading = await EnergyReading.create({
      house: internalHouse,
      type,
      voltage,
      current,
      power,
      energy: energy ?? 0,
    });

    res.status(201).json({ message: "Energy reading saved successfully", data: reading });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getLatestReading = async (req, res) => {
  try {
    const filter = allowedFilter(req);
    if (req.query.type) filter.type = req.query.type;
    const reading = await EnergyReading.findOne(filter).sort({ createdAt: -1 });
    res.json(reading);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getHistory = async (req, res) => {
  try {
    const filter = allowedFilter(req);
    if (req.query.type) filter.type = req.query.type;
    const history = await EnergyReading.find(filter).sort({ createdAt: -1 }).limit(200);
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getDashboardData = async (req, res) => {
  try {
    const house = req.user.role === "admin" ? req.query.house : roleHouse(req.user.role);
    if (!house) return res.status(400).json({ message: "Select a workspace" });

    const [solar, load, recent] = await Promise.all([
      EnergyReading.findOne({ house, type: "solar" }).sort({ createdAt: -1 }),
      EnergyReading.findOne({ house, type: "load" }).sort({ createdAt: -1 }),
      EnergyReading.find({ house }).sort({ createdAt: -1 }).limit(12),
    ]);

    res.json({ house, solar, load, recent });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { saveReading, getLatestReading, getHistory, getDashboardData };
