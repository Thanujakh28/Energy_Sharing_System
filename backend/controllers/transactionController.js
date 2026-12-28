const Transaction = require("../models/Transaction");
const blockchain = require("../blockchain/blockchain");
const { createEnergyTransaction } = require("../services/transactionService");

const createTransaction = async (req, res) => {
  try {
    if (req.user.role !== "admin" && req.user.role !== "producer") {
      return res.status(403).json({ message: "Only producers or admins can create transactions" });
    }

    const { producer, consumer, energy, source, relayStatus } = req.body;
    const result = await createEnergyTransaction(
      producer,
      consumer,
      energy,
      source,
      relayStatus
    );

    return res.status(201).json(result);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

function roleFilter(req) {
  if (req.user.role === "admin") return {};
  if (req.user.role === "producer") {
    return { producer: { $in: [req.user.id, req.user.name, req.user.email] } };
  }
  return { consumer: { $in: [req.user.id, req.user.name, req.user.email] } };
}

const getTransactions = async (req, res) => {
  try {
    const data = await Transaction.find(roleFilter(req))
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    return res.json(data);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getBlockchain = async (req, res) => {
  try {
    const transactions = await Transaction.find(roleFilter(req))
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    const blocks = await blockchain.getBlocks(200);
    const valid = await blockchain.isValid();

    return res.json({
      valid,
      transactions,
      blocks,
      count: transactions.length,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { createTransaction, getTransactions, getBlockchain };
