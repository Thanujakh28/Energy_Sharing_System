const crypto = require("crypto");
const Block = require("../models/Block");
const Transaction = require("../models/Transaction");

function makeHash(index, timestamp, transaction, previousHash) {
  return crypto
    .createHash("sha256")
    .update(
      String(index) +
        String(previousHash || "") +
        String(timestamp) +
        JSON.stringify(transaction)
    )
    .digest("hex");
}

// Rebuild the exact transaction payload that addBlock() hashed.
function payloadFor(transaction) {
  return {
    transactionId: transaction._id,
    producer: transaction.producer,
    consumer: transaction.consumer,
    energy: transaction.energy,
    source: transaction.source,
    relayStatus: transaction.relayStatus,
  };
}

// Block creation must be serialized. MQTT handlers and HTTP requests share
// this single process, so two concurrent callers could otherwise both read
// the same "latest" block and create duplicate genesis blocks (index 0).
let chainLock = Promise.resolve();

function withChainLock(task) {
  const run = chainLock.then(task, task);
  chainLock = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

const blockchain = {
  async addBlock(transaction) {
    return withChainLock(async () => {
      const latest = await Block.findOne().sort({ index: -1 });
      const index = latest ? latest.index + 1 : 0;
      const previousHash = latest ? latest.hash : "0";
      const timestamp = new Date().toISOString();
      const hash = makeHash(index, timestamp, transaction, previousHash);

      // Store the exact ISO timestamp used in the hash so that isValid()
      // can recompute and verify every block hash without ambiguity.
      const block = await Block.create({
        index,
        previousHash,
        hash,
        transactionId: transaction.transactionId,
        verified: true,
        createdAt: new Date(timestamp),
      });

      return block;
    });
  },

  async getBlocks(limit = 200) {
    return Block.find().sort({ index: 1, createdAt: 1 }).limit(limit).lean();
  },

  // Full integrity check: sequential indices, previousHash linkage,
  // transaction references, and recomputation of every SHA-256 block hash.
  // Any failure is reported; no automatic rewriting of the chain is performed.
  async diagnoseChain() {
    const blocks = await this.getBlocks(10000);
    if (!blocks.length) return { valid: true };

    const ids = blocks.map((b) => b.transactionId).filter(Boolean);
    const transactions = await Transaction.find({ _id: { $in: ids } }).lean();
    const txById = new Map(transactions.map((t) => [String(t._id), t]));

    for (let i = 0; i < blocks.length; i += 1) {
      const current = blocks[i];
      const expectedPreviousHash = i === 0 ? "0" : blocks[i - 1].hash;

      if (current.index !== i) {
        return { valid: false, index: i, reason: "Unexpected block index" };
      }
      if (current.previousHash !== expectedPreviousHash) {
        return { valid: false, index: i, reason: "Broken previousHash linkage" };
      }
      if (current.transactionId == null) {
        return { valid: false, index: i, reason: "Missing transaction reference" };
      }

      const transaction = txById.get(String(current.transactionId));
      if (!transaction) {
        return { valid: false, index: i, reason: "Referenced transaction not found" };
      }

      const expectedHash = makeHash(
        current.index,
        new Date(current.createdAt).toISOString(),
        payloadFor(transaction),
        current.previousHash
      );
      if (current.hash !== expectedHash) {
        return { valid: false, index: i, reason: "Recomputed block hash mismatch" };
      }
    }

    return { valid: true };
  },

  async isValid() {
    return (await this.diagnoseChain()).valid;
  },
};

module.exports = blockchain;
