const Transaction = require("../models/Transaction");
const blockchain = require("../blockchain/blockchain");

const createTransaction = async (req, res) => {
    try {

        const transaction = await Transaction.create(req.body);

        const block = blockchain.addBlock({
            transactionId: transaction._id,
            producer: transaction.producer,
            consumer: transaction.consumer,
            energy: transaction.energy,
        });

        res.status(201).json({
            transaction,
            block,
        });

    } catch (error) {

        res.status(500).json({
            message: error.message,
        });

    }
};

const getTransactions = async (req, res) => {

    const data = await Transaction.find().sort({
        createdAt: -1,
    });

    res.json(data);
};

module.exports = {
    createTransaction,
    getTransactions,
};