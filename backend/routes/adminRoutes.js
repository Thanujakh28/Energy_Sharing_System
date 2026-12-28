const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const { getDashboardStats } = require("../controllers/adminController");

const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin") return res.status(403).json({ message: "Admin access required" });
  next();
};

router.get("/dashboard", protect, adminOnly, getDashboardStats);
module.exports = router;
