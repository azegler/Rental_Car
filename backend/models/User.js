const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: "Imie wymagane",
    max: 25,
  },
  lastName: {
    type: String,
    required: "Nazwisko wymagane",
    max: 25,
  },
  email: {
    type: String,
    required: "E-mail wymagany",
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: "Hasło wymagane",
    select: false,
    max: 25,
  },
  role: {
    type: String,
    enum: ["admin", "user"],
    default: "user",
  },
});

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.generateAuthToken = function () {
  const token = jwt.sign(
    { _id: this._id, role: this.role },
    process.env.JWT_SECRET,
    {
      expiresIn: "1h",
    }
  );
  return token;
};

const User = mongoose.model("User", userSchema);
module.exports = User;
