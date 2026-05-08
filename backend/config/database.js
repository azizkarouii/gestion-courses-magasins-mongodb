const mongoose = require("mongoose");

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;
  const maxRetries = Number(process.env.MONGODB_MAX_RETRIES || 10);
  const retryDelayMs = Number(process.env.MONGODB_RETRY_DELAY_MS || 5000);

  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    try {
      await mongoose.connect(mongoUri);
      console.log("MongoDB connected");
      return;
    } catch (error) {
      const isLast = attempt === maxRetries;
      console.error(`MongoDB connection attempt ${attempt}/${maxRetries} failed:`, error.message);

      if (isLast) {
        process.exit(1);
      }

      await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
    }
  }
};

module.exports = connectDB;
