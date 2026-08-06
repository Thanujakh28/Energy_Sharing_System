const mongoose = require("mongoose");

const blockSchema = new mongoose.Schema(
  {
    index: Number,
    previousHash: String,
    hash: String,
    transactionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Transaction",
    },
    verified: {
      type: Boolean,
      default: true,
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Block", blockSchema);