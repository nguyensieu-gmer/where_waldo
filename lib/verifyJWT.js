const jwt = require("jsonwebtoken");

function verifyToken(req, res, next) {
  const headerBearer = req.headers["Authorization"];
  if (typeof headerBearer !== "undefined") {
    const token = headerBearer.split(" ")[1];
    try {
      const decoded = jwt.decode(token, process.env.JWT_SECRET);
      req.user = decoded;
      return next();
    } catch (error) {
      console.error("Failed to verify token");
      return res.sendStatus(401).json({ message: "Failed to verify token" });
    }
  }
}

module.exports = verifyToken;
