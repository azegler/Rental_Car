import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar } from "@fortawesome/free-solid-svg-icons";

const Stars = () => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <span key={i} className="star">
        <FontAwesomeIcon icon={faStar} style={{ color: "#ffd700" }} />
      </span>
    );
  }
  return <div className="stars">{stars}</div>;
};

export default Stars;
