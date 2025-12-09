import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Login from "./components/Login";
import Register from "./components/Register";
import AdminDashboard from "./components/AdminDashboard";
import UserDashboard from "./components/UserDashboard";
import Home from "./components/Home";
import CarDetails from "./components/CarDetails";
import ReservationsSection from "./components/ReservationsSection";

const App = () => {
  return (
    <Router>
      <Navbar />
      <div className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />{" "}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/user" element={<UserDashboard />} />
          <Route path="/car/:carId" element={<CarDetails />} />
          <Route path="/reservations" element={<ReservationsSection />} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;
