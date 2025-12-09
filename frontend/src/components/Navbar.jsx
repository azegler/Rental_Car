import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { logoutUser } from "../api/auth";

const Navbar = () => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!sessionStorage.getItem("token")
  );
  const role = sessionStorage.getItem("role");

  const handleLogout = async () => {
    try {
      await logoutUser();
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("role");
      setIsLoggedIn(false);
      navigate("/login");
    } catch (err) {
      alert(err.message);
    }
  };

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    setIsLoggedIn(!!token);
  }, [sessionStorage.getItem("token")]);

  return (
    <nav>
      <ul>
        <li>
          <Link to="/">
            <div className="logo">RentalCar</div>
          </Link>
        </li>
      </ul>
      {role === "admin" && (
        <ul className="navbar-links">
          <li>
            <Link className="navbar-button" to="/admin">
              Panel administatora
            </Link>
          </li>
        </ul>
      )}
      {role === "user" && (
        <ul className="navbar-links">
          <li>
            <Link className="navbar-button" to="/user">
              Panel użytkownika
            </Link>
          </li>
        </ul>
      )}
      <ul className="navbar-links">
        {isLoggedIn ? (
          <li>
            <button className="navbar-button" onClick={handleLogout}>
              Wyloguj
            </button>
          </li>
        ) : (
          <>
            <li>
              <Link className="navbar-button" to="/login">
                Zaloguj
              </Link>
            </li>
            <li>
              <Link className="navbar-button" to="/register">
                Zarejestruj
              </Link>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;
