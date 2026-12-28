const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const { saveReading, getLatestReading, getHistory, getDashboardData } = require("../controllers/energyController");

router.post("/reading", protect, saveReading);
router.get("/latest", protect, getLatestReading);
router.get("/history", protect, getHistory);
router.get("/dashboard", protect, getDashboardData);
router.get("/producer", protect, getDashboardData);

module.exports = router;
