const User = require("../models/User");
const bcrypt = require("bcryptjs");
const Blacklist = require("../models/Blacklist.js");

const registerUser = async (req, res) => {
  const { firstName, lastName, email, password } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        status: "failed",
        data: [],
        message:
          "Wygląda na to, że masz już konto. Zaloguj się, zamiast tworzyć nowe.",
      });
    }

    const user = new User({
      firstName,
      lastName,
      email,
      password,
      role: "user",
    });

    const savedUser = await user.save();

    const { password: _, ...user_data } = savedUser._doc;

    res.status(201).json({
      status: "success",
      data: [user_data],
      message:
        "Dziękujemy za rejestrację u nas. Twoje konto zostało pomyślnie utworzone.",
    });
  } catch (err) {
    console.error("Error podczas rejestracji:", err);
    res.status(500).json({
      status: "error",
      code: 500,
      data: [],
      message: "Server Error",
    });
  }
};

const loginUser = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      console.log("User nie znaleziony przez e-mail:", email);
      return res.status(400).json({
        status: "failed",
        data: [],
        message:
          "Nieprawidłowy email lub hasło. Spróbuj ponownie, używając poprawnych danych.",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      `${req.body.password}`,
      user.password
    );

    if (!isPasswordValid) {
      console.log(
        "Nieprawidłowa próba logowania z hasłem dla adresu email:",
        email
      );
      return res.status(401).json({
        status: "failed",
        data: [],
        message:
          "Invalid email or password. Please try again with the correct credentials.",
      });
    }

    const token = user.generateAuthToken();

    const cookieName =
      user.role === "admin" ? "AdminSessionID" : "UserSessionID";

    res.cookie(cookieName, token, {
      maxAge: 20 * 60 * 1000,
      httpOnly: true,
      secure: false,
      sameSite: "Lax",
    });

    res.status(200).json({
      status: "success",
      message: "Zalogowano pomyślnie",
      token: token,
      role: user.role,
      userId: user._id,
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({
      status: "error",
      code: 500,
      data: [],
      message: "Server Error",
    });
  }
};

const logoutUser = async (req, res) => {
  try {
    const authHeader = req.headers["cookie"];
    if (!authHeader) return res.sendStatus(204);
    const cookie = authHeader.split("=")[1];
    const accessToken = cookie.split(";")[0];
    const checkIfBlacklisted = await Blacklist.findOne({ token: accessToken });

    if (checkIfBlacklisted) return res.sendStatus(204);
    const newBlacklist = new Blacklist({
      token: accessToken,
    });
    await newBlacklist.save();
    res.setHeader("Clear-Site-Data", '"cookies"');
    res.status(200).json({ message: "Wylogowano!" });
  } catch (err) {
    res.status(500).json({
      status: "error",
      message: "Server Error",
    });
  }
};

module.exports = { registerUser, loginUser, logoutUser };
