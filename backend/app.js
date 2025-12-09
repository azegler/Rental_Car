const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const authRoutes = require("./routes/auth");
const cookieParser = require("cookie-parser");
const verifycookie = require("./middleware/verify");
const adminRoutes = require("./routes/admin");
const carRoutes = require("./routes/car");
const reservationRoutes = require("./routes/reservation");
const http = require("http");
const socketIo = require("socket.io");

dotenv.config();
const cors = require("cors");

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

app.use(express.json());
app.disable("x-powered-by");
app.use(cookieParser());
app.use(express.urlencoded({ extended: false }));

const corsOptions = {
  origin: "http://localhost:5173",
  credentials: true,
};
app.use(cors(corsOptions));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.error("MongoDB connection error:", err));

app.get("/", (req, res) => {
  try {
    res.status(200).json({
      status: "success",
      data: [],
      message: "Welcome to our API homepage!",
    });
  } catch (err) {
    res.status(500).json({
      status: "error",
      message: "Internal Server Error",
    });
  }
});

const advertisements = [
  {
    title: "Zimowa promocja na wynajem!",
    content:
      "Skorzystaj z 20% zniżki na wynajem wszystkich samochodów! Spiesz się, promocja trwa do końca miesiąca.",
  },
  {
    title: "Wynajem na ferie!",
    content:
      "Planujesz ferie? Wypożycz samochód z rabatem 15%! Oferta ważna tylko przez najbliższy tydzień.",
  },
  {
    title: "Nowe modele w ofercie!",
    content:
      "Zobacz najnowsze modele samochodów w naszej ofercie i wynajmij już teraz! Komfort i nowoczesność w jednym.",
  },
  {
    title: "Wynajem na weekend!",
    content:
      "Planujesz weekendowy wyjazd? Wynajmij samochód na 3 dni i zapłać tylko za 2! Oferta ważna w każdy weekend.",
  },
  {
    title: "Wypożycz samochód i zaoszczędź!",
    content:
      "Długoterminowy wynajem samochodu? Zyskaj 25% rabatu na 30 dni wynajmu! Sprawdź naszą ofertę.",
  },
  {
    title: "Ekologiczne auta na wynajem!",
    content:
      "Zrób krok ku przyszłości – wypożycz elektryczny samochód! Teraz z rabatem 10% na każdy model elektryczny.",
  },
];

let currentAdIndex = 0;

io.on("connection", (socket) => {
  console.log("Nowe połączenie z klientem");

  socket.emit("advertisement", advertisements[currentAdIndex]);

  const adInterval = setInterval(() => {
    currentAdIndex = (currentAdIndex + 1) % advertisements.length;
    io.emit("advertisement", advertisements[currentAdIndex]);
  }, 5000);

  socket.on("registerUser", (userId) => {
    socket.join(userId);
    console.log(`Użytkownik ${userId} połączony z socketem.`);
  });

  const adminId = "6786bfa3232425c9d831d2cf";
  const userId = socket.handshake.query.userId;
  const userRole = socket.handshake.query.role;

  if (!userId || !userRole) {
    console.error("Nie podano wymaganych danych (userId lub role)");
    return;
  }

  if (userRole === "admin") {
    socket.join("adminRoom");
    console.log(`Administrator ${userId} połączony z adminRoom`);

    socket.on("joinUserRoom", (userRoom) => {
      socket.join(userRoom);
      console.log(`Administrator dołączył do pokoju użytkownika: ${userRoom}`);
    });
  } else {
    const userRoom = `${adminId}-${userId}`;
    socket.join(userRoom);
    console.log(`Użytkownik ${userId} połączony z pokojem: ${userRoom}`);

    socket.to("adminRoom").emit("userConnected", { userId });

    socket.to(userRoom).emit("receiveMessage", {
      message: "Użytkownik połączony z czatem.",
      senderId: adminId,
    });

    if (!Object.keys(socket.rooms).includes(userRoom)) {
      socket.join(userRoom);
      console.log(`Administrator połączony z pokojem użytkownika: ${userRoom}`);
    }
  }

  socket.on("sendMessageToAdmin", (data) => {
    const { message, userRoom, userId } = data;
    const messageText =
      typeof message === "object" ? JSON.stringify(message) : message;

    io.to(userRoom).emit("receiveMessage", {
      message: messageText,
      senderId: userId,
    });

    console.log(`Wiadomość od użytkownika ${userId} do admina: ${messageText}`);
  });

  socket.on("sendMessageToUser", ({ message, recipientId }) => {
    const userRoom = `${adminId}-${recipientId}`;
    io.to(userRoom).emit("receiveMessage", {
      message,
      senderId: adminId,
    });
    console.log(
      `Wiadomość od admina ${adminId} do użytkownika ${recipientId}: ${message}`
    );
  });

  socket.on("disconnect", () => {
    console.log("Klient rozłączony");
    clearInterval(adInterval);
  });
});

setInterval(() => {
  io.emit("advertisement", advertisements[currentAdIndex]);
  currentAdIndex = (currentAdIndex + 1) % advertisements.length;
}, 5000);

setInterval(() => {
  io.emit("advertisement", advertisements[currentAdIndex]);
  currentAdIndex = (currentAdIndex + 1) % advertisements.length;
}, 5000);

app.use("/uploads", express.static("uploads"));

app.use("/api/auth", authRoutes);

app.use("/api/admin", adminRoutes);

app.use("/api", carRoutes);

app.use("/api", reservationRoutes);

app.get("/user", verifycookie("user"), (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Witaj na panelu uzytkownika!",
  });
});
app.get("/admin", verifycookie("admin"), (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Witaj na panelu admina!",
  });
});

app.set("socketio", io);
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
