const jwt = require("jsonwebtoken");

// Middleware that verifies the JWT token sent by the client.
// Usage in routes: router.get("/protected", protect, controller)
const protect = (req, res, next) => {
  // Get token from the Authorization header: "Bearer <token>"
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      status: "error",
      message: "Not authorized - no token provided",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    // Verify the token signature using JWT_SECRET from .env
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // decoded contains the payload we signed (user id, role, etc.)
    req.user = decoded;
    next(); // token is valid - continue to the route handler
  } catch (error) {
    return res.status(401).json({
      status: "error",
      message: "Not authorized - invalid or expired token",
    });
  }
};

// Middleware that checks whether the logged-in user has one of the allowed roles.
// Must be used AFTER protect (which sets req.user).
// Usage: router.post("/", protect, authorize("admin"), controller)
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        status: "error",
        message: "You do not have permission to perform this action",
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
