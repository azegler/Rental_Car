import React, { useState, useEffect } from "react";

const SearchUsers = ({ onSearch, query, setQuery }) => {
  const handleSearch = () => {
    sessionStorage.setItem("searchQuery", query.trim());
    onSearch(query.trim());
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  useEffect(() => {
    const savedQuery = sessionStorage.getItem("searchQuery");
    if (savedQuery) {
      setQuery(savedQuery);
    }
  }, [setQuery]);

  return (
    <div className="search-container">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyPress}
        placeholder="Szukaj użytkowników..."
        className="search-input"
      />
      <button onClick={handleSearch} className="search-button">
        Szukaj
      </button>
    </div>
  );
};

export default SearchUsers;
