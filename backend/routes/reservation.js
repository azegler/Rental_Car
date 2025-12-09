const express = require("express");
const {
  createReservation,
  getReservations,
  checkExistingReservation,
  getAllReservations,
  deleteReservation,
  updateReservation,
} = require("../controllers/reservationController");
const verifycookie = require("../middleware/verify");

const router = express.Router();

router.get(
  "/reservations/check/:carId",
  verifycookie("user"),
  checkExistingReservation
);

router.post("/reservations", verifycookie("user"), createReservation);

router.get("/reservations", verifycookie("user"), getReservations);
router.get("/admin/reservations", verifycookie("admin"), getAllReservations);
router.put("/admin/reservations/:id", verifycookie("admin"), updateReservation);
router.delete(
  "/admin/reservations/:id",
  verifycookie("admin"),
  deleteReservation
);

module.exports = router;
