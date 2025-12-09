const mongoose = require("mongoose");

const carSchema = new mongoose.Schema({
  make: {
    type: String,
    required: true,
    max: 50,
  },
  model: {
    type: String,
    required: true,
    max: 50,
  },
  year: {
    type: Number,
    required: true,
    min: 1900,
    max: new Date().getFullYear(),
  },
  color: {
    type: String,
    required: true,
    max: 20,
  },
  fuelType: {
    type: String,
    required: true,
    enum: ["benzyna", "diesel", "elektryczny", "hybrydowy"],
    default: "benzyna",
  },
  engineCapacity: {
    type: Number,
    required: true,
  },
  rentalPrice: {
    type: Number,
    required: true,
    min: 0,
  },
  carImageUrl: {
    type: String,
    required: false,
  },
});

const Car = mongoose.model("Car", carSchema);

module.exports = Car;
