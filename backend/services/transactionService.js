const Transaction = require("../models/Transaction");
const blockchain = require("../blockchain/blockchain");

const createEnergyTransaction = async (
    producer,
    consumer,
    energy,
    source,
    relayStatus
) => {

    try {

        const transaction = await Transaction.create({
            producer,
            consumer,
            energy,
            source,
            relayStatus,
        });

        const block = blockchain.addBlock({
            transactionId: transaction._id,
            producer,
            consumer,
            energy,
            source,
            relayStatus,
        });

        console.log("✅ Transaction Created");
        console.log("🔗 Block Added");

        return {
            transaction,
            block,
        };

    } catch (error) {

        console.error(
            "❌ Transaction Error:",
            error.message
        );

    }

};

module.exports = {
    createEnergyTransaction,
};