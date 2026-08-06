const express = require("express");
const router = express.Router();

const {
    saveReading,
    getLatestReading,
    getHistory,
    getProducerData,
} = require("../controllers/energyController");

const protect = require("../middleware/authMiddleware");

// Save Energy Reading
router.post("/reading", protect, saveReading);

// Get Latest Reading
router.get("/latest", protect, getLatestReading);

// Get Reading History
router.get("/history", protect, getHistory);

//Get Producer
router.get("/producer", protect, getProducerData);

module.exports = router;