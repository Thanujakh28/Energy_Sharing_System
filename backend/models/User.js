const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["admin", "producer", "consumer"], required: true },
    // Internal device/house mapping. Users never choose this during registration.
    houseId: { type: String, enum: ["HouseA", "HouseB"], default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
