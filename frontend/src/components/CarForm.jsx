const CarForm = ({
  formData,
  isEditing,
  onInputChange,
  onImageChange,
  onSubmit,
  onClose,
}) => {
  return (
    <div className="modal">
      <div className="modal-content-car">
        <h3>{isEditing ? "Edytuj samochód" : "Dodaj samochód"}</h3>
        <form onSubmit={onSubmit} className="car-form">
          <div className="form-group">
            <label>Marka</label>
            <input
              type="text"
              name="make"
              value={formData.make}
              onChange={onInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Model</label>
            <input
              type="text"
              name="model"
              value={formData.model}
              onChange={onInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Rok</label>
            <input
              type="number"
              name="year"
              value={formData.year}
              onChange={onInputChange}
              min="1900"
              max="2025"
              required
            />
          </div>
          <div className="form-group">
            <label>Kolor</label>
            <select
              name="color"
              value={formData.color}
              onChange={onInputChange}
              required
            >
              <option value="">Wybierz kolor</option>
              <option value="czerwony">Czerwony</option>
              <option value="niebieski">Niebieski</option>
              <option value="zielony">Zielony</option>
              <option value="czarny">Czarny</option>
              <option value="biały">Biały</option>
              <option value="żółty">Żółty</option>
              <option value="szary">Szary</option>
              <option value="srebrny">Srebrny</option>
              <option value="pomarańczowy">Pomarańczowy</option>
            </select>
          </div>
          <div className="form-group">
            <label>Rodzaj paliwa</label>
            <select
              name="fuelType"
              value={formData.fuelType}
              onChange={onInputChange}
              required
            >
              <option value="">Wybierz typ paliwa</option>
              <option value="benzyna">Benzyna</option>
              <option value="diesel">Diesel</option>
              <option value="elektryczny">Elektryczny</option>
              <option value="hybrydowy">Hybrydowy</option>
            </select>
          </div>
          <div className="form-group">
            <label>Pojemność silnika</label>
            <select
              name="engineCapacity"
              value={formData.engineCapacity}
              onChange={onInputChange}
              required
            >
              <option value="">Wybierz pojemność</option>
              <option value="1000">1000</option>
              <option value="1200">1200</option>
              <option value="1400">1400</option>
              <option value="1600">1600</option>
              <option value="2000">2000</option>
              <option value="2500">2500</option>
              <option value="3000">3000</option>
              <option value="4000">4000</option>
            </select>
          </div>
          <div className="form-group">
            <label>Cena wynajmu</label>
            <input
              type="number"
              name="rentalPrice"
              value={formData.rentalPrice}
              onChange={onInputChange}
              min="0"
              required
            />
          </div>
          <div className="form-group">
            <label>Zdjęcie</label>
            <input type="file" onChange={onImageChange} />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-submit">
              {isEditing ? "Zapisz" : "Dodaj"}
            </button>
            <button type="button" className="btn-close" onClick={onClose}>
              Zamknij
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CarForm;
