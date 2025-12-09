const Reservation = require("../models/Reservation");
const Car = require("../models/Car");

const createReservation = async (req, res) => {
  try {
    const { carId, startDate, endDate } = req.body;
    const userId = req.user._id;

    const car = await Car.findById(carId);
    if (!car) {
      return res.status(400).json({
        status: "error",
        message: "Samochod nieznaleziony",
      });
    }

    const existingReservation = await Reservation.findOne({
      car: carId,
      $or: [{ startDate: { $lt: endDate }, endDate: { $gt: startDate } }],
    });

    if (existingReservation) {
      return res.status(400).json({
        status: "error",
        message: "Samochod juz jest zarezerwowany",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffInTime = end - start;
    const diffInDays = diffInTime / (1000 * 3600 * 24);

    if (diffInDays <= 0) {
      return res.status(400).json({
        status: "error",
        message: "Data zwrotu musi byc pozniejsza niz wynajecia",
      });
    }
    const totalCost = diffInDays * car.rentalPrice;

    const newReservation = new Reservation({
      user: userId,
      car: carId,
      startDate,
      endDate,
      totalCost,
    });

    await newReservation.save();

    return res.status(201).json({
      status: "success",
      data: newReservation,
      message: "Rezerwacja utworzona pomyslnie",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      status: "error",
      message: "Server Error",
    });
  }
};

const getReservations = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Nieautoryzowany dostęp. Brak danych użytkownika.",
      });
    }

    const userId = req.user._id;
    const reservations = await Reservation.find({ user: userId })
      .populate("car", "make model year color")
      .populate("user", "firstName lastName email");

    if (!reservations || reservations.length === 0) {
      return res.status(200).json({
        status: "success",
        message: "Brak rezerwacji dla tego użytkownika.",
        data: [],
      });
    }

    return res.status(200).json({
      status: "success",
      data: reservations,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      status: "error",
      message: "Błąd serwera podczas pobierania rezerwacji.",
    });
  }
};

const checkExistingReservation = async (req, res) => {
  try {
    const { carId } = req.params;
    const userId = req.user._id;
    const { startDate, endDate } = req.query;
    const existingReservation = await Reservation.findOne({
      user: userId,
      car: carId,
      $or: [
        {
          startDate: { $lt: new Date(endDate) },
          endDate: { $gt: new Date(startDate) },
        },
      ],
    });

    if (existingReservation) {
      return res.status(200).json({
        status: "error",
        message: "Masz już rezerwację na ten samochód w tym okresie.",
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Nie masz rezerwacji na ten samochód w tym okresie.",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      status: "error",
      message: "Błąd podczas sprawdzania rezerwacji.",
    });
  }
};
const getAllReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find()
      .populate("car", "make model year color rentalPrice")
      .populate("user", "firstName lastName email");

    return res.status(200).json({
      status: "success",
      data: reservations,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      status: "error",
      message: "Błąd serwera podczas pobierania wszystkich rezerwacji.",
    });
  }
};

const updateReservation = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    console.log("Aktualizowanie rezerwacji o ID:", id);
    console.log("Nowy status:", status);

    const reservation = await Reservation.findById(id).populate("car");
    if (!reservation) {
      return res.status(404).json({ message: "Rezerwacja nie znaleziona" });
    }

    console.log("Znaleziono rezerwację:", reservation);

    reservation.status = status;
    const updatedReservation = await reservation.save();

    console.log("Zaktualizowana rezerwacja:", updatedReservation);

    const io = req.app.get("socketio");

    io.to(reservation.user.toString()).emit("reservationUpdated", {
      reservationId: id,
      newStatus: status,
      updatedReservation,
      car: reservation.car,
    });
    console.log(`Emituje do użytkownika: ${reservation.user.toString()}`);

    res.status(200).json(updatedReservation);
  } catch (error) {
    console.error("Błąd serwera:", error);
    res.status(500).json({ message: "Błąd serwera" });
  }
};

const deleteReservation = async (req, res) => {
  try {
    const { id } = req.params;

    const reservation = await Reservation.findByIdAndDelete(id);
    if (!reservation) {
      return res.status(404).json({
        status: "error",
        message: "Rezerwacja nieznaleziona.",
      });
    }

    return res.status(200).json({
      status: "success",
      message: "Rezerwacja usunięta pomyślnie.",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      status: "error",
      message: "Błąd podczas usuwania rezerwacji.",
    });
  }
};

module.exports = {
  createReservation,
  getReservations,
  checkExistingReservation,
  getAllReservations,
  deleteReservation,
  updateReservation,
};
