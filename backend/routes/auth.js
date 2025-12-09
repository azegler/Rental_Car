const express = require("express");

const {
  registerUser,
  loginUser,
  logoutUser,
} = require("../controllers/authController");

const Validate = require("../middleware/validate.js");
const { check } = require("express-validator");
const router = express.Router();

router.post(
  "/register",
  check("email")
    .isEmail()
    .withMessage("Wprowadz poprawny email")
    .normalizeEmail(),
  check("firstName")
    .not()
    .isEmpty()
    .withMessage("Imie wymagane")
    .trim()
    .escape(),
  check("lastName")
    .not()
    .isEmpty()
    .withMessage("Nazwisko wymagane")
    .trim()
    .escape(),
  check("password")
    .notEmpty()
    .isLength({ min: 8 })
    .withMessage("Musi byc przynajmniej 8 znakow"),
  Validate,
  registerUser
);

router.post(
  "/login",
  check("email")
    .isEmail()
    .withMessage("Wprowadz poprawny email")
    .normalizeEmail(),
  check("password").not().isEmpty(),
  Validate,
  loginUser
);

router.post("/logout", logoutUser);

module.exports = router;
