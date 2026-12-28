require("dotenv").config();

const mongoose = require("mongoose");

async function testConnection() {
  try {
    console.log("Mongo URI:");
    console.log(process.env.MONGO_URI);

    await mongoose.connect(process.env.MONGO_URI);

    console.log("✅ MongoDB Connected Successfully!");

    await mongoose.disconnect();

    console.log("✅ Connection Closed");
  } catch (error) {
    console.log("❌ MongoDB Connection Failed");
    console.log(error);
  }
}

testConnection();