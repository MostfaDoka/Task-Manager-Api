import "dotenv/config";
import app from "./src/app.js";
import prisma from "./src/config/prisma.js";
import redisClient from "./src/config/redis.js";

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await prisma.$connect();
    console.log("Database connected successfully");

    try {
      await redisClient.connect();
      console.log("Redis connected successfully");
    } catch (error) {
      console.error("Redis unavailable:", error.message);
      console.log("Starting server without Redis...");
    }

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();