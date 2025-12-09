const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Blacklist = require("../models/Blacklist.js");

const verifycookie = (role) => {
  return async (req, res, next) => {
    try {
      const authHeader = req.headers["cookie"];
      if (!authHeader) return res.sendStatus(401);

      let cookie;
      if (role === "admin") {
        cookie = authHeader
          .split("; ")
          .find((cookie) => cookie.startsWith("AdminSessionID"));
      } else {
        cookie = authHeader
          .split("; ")
          .find((cookie) => cookie.startsWith("UserSessionID"));
      }

      const accessToken = cookie.split("=")[1];

      const checkIfBlacklisted = await Blacklist.findOne({
        token: accessToken,
      });
      if (checkIfBlacklisted) {
        return res.status(401).json({ message: "Sesja wygasła. Zaloguj się" });
      }

      jwt.verify(accessToken, process.env.JWT_SECRET, async (err, decoded) => {
        if (err) {
          return res
            .status(401)
            .json({ message: "Sesja wygasła. Zaloguj się" });
        }

        const user = await User.findById(decoded._id);

        if (!user) {
          return res.status(401).json({ message: "Uzytkownik nieznaleziony" });
        }

        const { password, ...userData } = user.toObject();

        req.user = userData;

        if (role && userData.role !== role) {
          return res.status(403).json({
            message: "Brak dostępu: Nie masz wymaganej roli",
          });
        }

        next();
      });
    } catch (error) {
      console.error("Error", error);
      res.status(500).json({
        status: "error",
        code: 500,
        data: [],
        message: "Server Error",
      });
    }
  };
};

module.exports = verifycookie;
