const mongoose = require("mongoose");

const energyReadingSchema = new mongoose.Schema(
{
    house: {
        type: String,
        enum: ["HouseA", "HouseB"],
        required: true,
    },

    type: {
        type: String,
        enum: ["solar", "load"],
        required: true,
    },

    voltage: {
        type: Number,
        required: true,
    },

    current: {
        type: Number,
        required: true,
    },

    power: {
        type: Number,
        required: true,
    },

    energy: {
        type: Number,
        default: 0,
        min: 0,
    }
},
{
    timestamps: true,
});

module.exports = mongoose.model("EnergyReading", energyReadingSchema);