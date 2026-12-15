import express from "express";
import cors from "cors";
import userRouter from "./routes/user.routes.js";
import taskRouter from "./routes/task.routes.js";
import globalErrorHandler from "./middlewares/error.middleware.js";

const app = express();

app.use(cors());
app.use(express.json());
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Server is healthy",
  });
});
app.use("/api/users", userRouter);
app.use("/api/tasks", taskRouter);
app.use(globalErrorHandler);
app.get("/", (req, res) => {
  res.json({
    status: "success",
    message: "Task Manager API is running",
  });
});

export default app;