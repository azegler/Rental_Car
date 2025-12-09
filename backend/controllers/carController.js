const Car = require("../models/Car");
const multer = require("multer");
const path = require("path");
const mongoose = require("mongoose");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + ext);
  },
});

const upload = multer({ storage: storage });

const createCar = async (req, res) => {
  const { make, model, year, color, fuelType, engineCapacity, rentalPrice } =
    req.body;

  const carImageUrl = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const newCar = new Car({
      make,
      model,
      year,
      color,
      fuelType,
      engineCapacity,
      rentalPrice,
      carImageUrl,
    });

    const savedCar = await newCar.save();

    res.status(201).json({
      status: "success",
      data: savedCar,
      message: "Samochod dodany pomyslnie.",
    });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({
      status: "error",
      message: "Fail w tworzeniu samochodu.",
    });
  }
};

const getCars = async (req, res) => {
  try {
    const cars = await Car.find();
    res.status(200).json({
      status: "success",
      data: cars,
    });
  } catch (err) {
    res.status(500).json({
      status: "error",
      message: "Fail w pobieraniiu samochodow.",
    });
  }
};

const updateCar = async (req, res) => {
  const { carId } = req.params;
  const { make, model, year, color, fuelType, engineCapacity, rentalPrice } =
    req.body;

  const carImageUrl = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({
        status: "failed",
        message: "Samochod nieznaleziony.",
      });
    }

    car.make = make || car.make;
    car.model = model || car.model;
    car.year = year || car.year;
    car.color = color || car.color;
    car.fuelType = fuelType || car.fuelType;
    car.engineCapacity = engineCapacity || car.engineCapacity;
    car.rentalPrice = rentalPrice || car.rentalPrice;

    if (carImageUrl) {
      car.carImageUrl = carImageUrl;
    }

    await car.save();

    res.status(200).json({
      status: "success",
      message: "Car updated successfully.",
      data: car,
    });
  } catch (err) {
    res.status(500).json({
      status: "error",
      message: "Failed to update car.",
    });
  }
};

const deleteCar = async (req, res) => {
  const { carId } = req.params;

  try {
    const car = await Car.findByIdAndDelete(carId);
    if (!car) {
      return res.status(404).json({
        status: "failed",
        message: "Samochod nieznaleziony.",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Samochod usuniety pomyslnie.",
    });
  } catch (err) {
    res.status(500).json({
      status: "error",
      message: "Fail w usuwaniu samochodu.",
    });
  }
};

const getCarById = async (req, res) => {
  const { carId } = req.params;

  if (!carId || !mongoose.Types.ObjectId.isValid(carId)) {
    return res.status(400).json({ message: "Złe ID" });
  }

  try {
    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({ message: "Samochod nieznaleziony" });
    }
    res.status(200).json(car);
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ message: "Error", error: err.message });
  }
};

module.exports = {
  createCar,
  getCars,
  updateCar,
  deleteCar,
  upload,
  getCarById,
};
