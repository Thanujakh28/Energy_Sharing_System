const EnergyReading = require("../models/EnergyReading");

// Save Energy Reading
const saveReading = async (req, res) => {
    try {
        const { house, voltage, current, power, energy } = req.body;

        const reading = await EnergyReading.create({
            house,
            voltage,
            current,
            power,
            energy,
        });

        res.status(201).json({
            message: "Energy reading saved successfully",
            data: reading,
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// Get Latest Reading
const getLatestReading = async (req, res) => {
    try {

        const { house, type } = req.query;

        const filter = {};

        if (house) {
            filter.house = house;
        }

        if (type) {
            filter.type = type;
        }

        const reading = await EnergyReading
            .findOne(filter)
            .sort({ createdAt: -1 });

        res.status(200).json(reading);

    } catch (error) {

        res.status(500).json({
            message: error.message,
        });

    }
};

// Get Reading History
const getHistory = async (req, res) => {
    try {
        const history = await EnergyReading.find()
            .sort({ createdAt: -1 });

        res.status(200).json(history);

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// Get Producer Dashboard Data
const getProducerData = async (req, res) => {
    try {

        const solar = await EnergyReading.findOne({
            house: "HouseA",
            type: "solar",
        }).sort({ createdAt: -1 });

        const load = await EnergyReading.findOne({
            house: "HouseA",
            type: "load",
        }).sort({ createdAt: -1 });

        res.status(200).json({
            solar,
            load,
        });

    } catch (error) {

        res.status(500).json({
            message: error.message,
        });

    }
};
module.exports = {
    saveReading,
    getLatestReading,
    getHistory,
    getProducerData,
};