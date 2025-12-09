const express = require("express");
const router = express.Router();
const verifycookie = require("../middleware/verify");

const {
  createCar,
  updateCar,
  deleteCar,
  getCars,
  getCarById,
  upload,
} = require("../controllers/carController");

router.post(
  "/cars",
  verifycookie("admin"),
  upload.single("carImage"),
  createCar
);

router.get("/cars", getCars);

router.get("/cars/:carId", getCarById);

router.put(
  "/cars/:carId",
  verifycookie("admin"),
  upload.single("carImage"),
  updateCar
);

router.delete("/cars/:carId", verifycookie("admin"), deleteCar);

module.exports = router;
