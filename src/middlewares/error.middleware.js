const globalErrorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.isOperational
    ? err.message
    : "Something went wrong";

  // Prisma errors
  if (err.code === "P2025") {
    statusCode = 404;
    message = "Resource not found";
  }

  if (err.code === "P2002") {
    statusCode = 409;
    message = "Resource already exists";
  }

  if (err.code === "P2003") {
    statusCode = 400;
    message = "Invalid related resource";
  }

  // Log unexpected errors on the server
  if (!err.isOperational) {
    console.error(err);
  }

  res.status(statusCode).json({
    status: statusCode >= 500 ? "error" : "fail",
    message,
  });
};

export default globalErrorHandler;