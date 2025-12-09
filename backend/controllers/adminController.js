const User = require("../models/User");
const mongoose = require("mongoose");

const createUser = async (req, res) => {
  const { firstName, lastName, email, password, role } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        status: "failed",
        data: [],
        message: "Zdaje sie ze juz takie konto istnieje.",
      });
    }

    const user = new User({
      firstName,
      lastName,
      email,
      password,
      role: role || "user",
    });

    const savedUser = await user.save();
    const { password: _, ...user_data } = savedUser._doc;
    res.status(201).json({
      status: "success",
      data: [user_data],
      message: "Dziekujemy za rejestracje.",
    });
  } catch (err) {
    console.error("Error podczas tworzenia uzytkownika:", err);
    res.status(500).json({
      status: "error",
      message: "Fail w tworzeniu uzytkownika.",
    });
  }
};

const updateUser = async (req, res) => {
  const { userId } = req.params;
  const { firstName, lastName, email, role } = req.body;

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        status: "failed",
        message: "Uzytkownik nie znaleziony.",
      });
    }

    user.firstName = firstName || user.firstName;
    user.lastName = lastName || user.lastName;
    user.email = email || user.email;
    if (role) user.role = role;

    await user.save();

    res.status(200).json({
      status: "success",
      message: "Update uzytkownika przeszedl pomyslnie.",
      data: user,
    });
  } catch (err) {
    res.status(500).json({
      status: "error",
      message: "Fail w update uzytkownika.",
    });
  }
};

const deleteUser = async (req, res) => {
  const { userId } = req.params;

  try {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        status: "failed",
        message: "Zly format danych.",
      });
    }

    const user = await User.findByIdAndDelete(userId);

    if (!user) {
      return res.status(404).json({
        status: "failed",
        message: "Uzytkownik nieznaleziony",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Uzytkownik usuniety pomyslnie.",
    });
  } catch (err) {
    console.error("Error przy usuwaniu uzytkownika:", err);
    res.status(500).json({
      status: "error",
      message: "Fail przy usuwaniu uzytkownika.",
    });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json({
      status: "success",
      data: users,
    });
  } catch (err) {
    res.status(500).json({
      status: "error",
      message: "Fail przy pobieraniu uzytkownikow.",
    });
  }
};

const searchUsers = async (req, res) => {
  const { query } = req.query;

  if (!query) {
    return res.status(400).json({
      status: "failed",
      message: "Wprowadz wyszukiwanie.",
    });
  }

  try {
    const users = await User.find({
      $or: [
        { firstName: { $regex: query, $options: "i" } },
        { lastName: { $regex: query, $options: "i" } },
        { email: { $regex: query, $options: "i" } },
      ],
    });

    res.status(200).json({
      status: "success",
      data: users,
    });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({
      status: "error",
      message: "Fail w wyszukiwaniu uzytkownikow.",
    });
  }
};

module.exports = {
  createUser,
  updateUser,
  deleteUser,
  getUsers,
  searchUsers,
};
