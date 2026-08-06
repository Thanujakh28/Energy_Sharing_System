const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
{
    producer: {
        type: String,
        required: true,
    },

    consumer: {
        type: String,
        required: true,
    },

    energy: {
        type: Number,
        required: true,
    },

    source: {
        type: String,
        enum: ["Solar", "Government"],
        required: true,
    },

    relayStatus: {
    type: String,
    enum: ["ON","OFF"],
    required:true,
}
},
{
    timestamps: true,
});

module.exports = mongoose.model("Transaction", transactionSchema);