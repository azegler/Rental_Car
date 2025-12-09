import React from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import Stars from "./Stars";
const Home = () => {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />
      <div className="home-container">
        <div className="text-and-image">
          <div className="text-section">
            <h1 className="logo-header">RentalCar</h1>{" "}
            <h1 className="main-header">Zaplanuj swoją podróż z nami</h1>
            <h2 className="sub-header">
              Zaoszczędź swoje pieniądze dzięki naszej ofercie
            </h2>
            <h3 className="small-header">
              Wynajmij samochód swoich marzeń. Gwarantujemy wygodę,
              bezpieczeństwo i najlepsze ceny!
            </h3>
            <button className="rent-button" onClick={() => navigate("/login")}>
              Wynajmij samochód
            </button>
          </div>
          <div className="image-section">
            <img src="car.png" alt="Car" className="car-image" />
          </div>
        </div>
      </div>
      <div className="reviews-section">
        <h2 className="reviews-header">Co mówią nasi klienci?</h2>
        <div className="review-cards">
          <div className="review-card">
            <Stars />
            <p>"Świetna obsługa i bardzo wygodne samochody!"</p>
            <span>- Jan Kowalski</span>
          </div>
          <div className="review-card">
            <Stars />
            <p>"Zdecydowanie polecam. Najlepsze ceny na rynku!"</p>
            <span>- Anna Nowak</span>
          </div>
          <div className="review-card">
            <Stars />
            <p>"Samochód był w idealnym stanie. Na pewno wrócę!"</p>
            <span>- Piotr Wiśniewski</span>
          </div>
        </div>
      </div>
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-left">
            <p>&copy; 2025 Rental Car. All Rights Reserved.</p>
          </div>
          <div className="footer-right">
            <ul>
              <li>Regulamin</li>
              <li>Polityka Prywatności</li>
              <li>Kontakt</li>
            </ul>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Home;
