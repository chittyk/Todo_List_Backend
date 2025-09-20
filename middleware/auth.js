const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization.split(" ")[1];
  console.log(req.headers);

  if (!authHeader) return res.status(401).json({ msg: "missing Token" });
  const decoded = jwt.verify(authHeader,process.env.JWT_SECRET);
  console.log("decoded : ", decoded);
  req.header = decoded.userId;
  next();
};
