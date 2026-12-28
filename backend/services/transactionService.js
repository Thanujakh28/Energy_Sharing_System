const Transaction = require("../models/Transaction");
const blockchain = require("../blockchain/blockchain");

function normalizeSource(source) {
  if (!source) return null;
  const value = String(source).trim().toLowerCase();
  if (value === "solar") return "Solar";
  if (value === "government" || value === "grid") return "Government";
  return null;
}

function normalizeRelayStatus(value, source) {
  if (typeof value === "boolean") return value;
  if (value !== undefined && value !== null) {
    const text = String(value).trim().toLowerCase();
    if (["on", "true", "1", "solar"].includes(text)) return true;
    if (["off", "false", "0", "government"].includes(text)) return false;
  }
  return normalizeSource(source) === "Solar";
}

async function createEnergyTransaction(
  producer,
  consumer,
  energy,
  source,
  relayStatus
) {
  const normalizedSource = normalizeSource(source);
  if (!normalizedSource) {
    throw new Error("Invalid transaction source. Use Solar or Government.");
  }

  const normalizedRelay = normalizeRelayStatus(relayStatus, normalizedSource);
  const numericEnergy = Number(energy);

  if (!Number.isFinite(numericEnergy) || numericEnergy < 0) {
    throw new Error("Invalid transaction energy value.");
  }

  const transaction = await Transaction.create({
    producer,
    consumer,
    energy: numericEnergy,
    source: normalizedSource,
    relayStatus: normalizedRelay,
    status: "Completed",
  });

  try {
    const block = await blockchain.addBlock({
      transactionId: transaction._id,
      producer,
      consumer,
      energy: numericEnergy,
      source: normalizedSource,
      relayStatus: normalizedRelay,
    });

    console.log(`✅ Transaction Created: ${transaction._id}`);
    console.log(`🔗 Block Added: #${block.index}`);

    return { transaction, block };
  } catch (error) {
    await Transaction.findByIdAndDelete(transaction._id);
    throw error;
  }
}

async function createIfStateChanged({
  producer = "HouseA",
  consumer = "HouseB",
  energy = 0,
  source,
  relayStatus,
}) {
  const normalizedSource = normalizeSource(source);
  const normalizedRelay = normalizeRelayStatus(relayStatus, normalizedSource);

  if (!normalizedSource) return null;

  const latest = await Transaction.findOne({ producer, consumer }).sort({ createdAt: -1 });

  if (
    latest &&
    latest.source === normalizedSource &&
    Boolean(latest.relayStatus) === normalizedRelay
  ) {
    return null;
  }

  return createEnergyTransaction(
    producer,
    consumer,
    energy,
    normalizedSource,
    normalizedRelay
  );
}

module.exports = {
  createEnergyTransaction,
  createIfStateChanged,
  normalizeSource,
  normalizeRelayStatus,
};
