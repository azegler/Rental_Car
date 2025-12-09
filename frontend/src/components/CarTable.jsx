const CarTable = ({ cars, loading, onDelete, onEdit, onAddCar }) => {
  return (
    <>
      <h2>Samochody</h2>
      <button onClick={onAddCar} className="btn-add-user">
        Dodaj samochód
      </button>
      {loading ? (
        <p>Ładowanie samochodów...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Marka</th>
              <th>Model</th>
              <th>Rok</th>
              <th>Kolor</th>
              <th>Rodzaj paliwa</th>
              <th>Pojemność silnika</th>
              <th>Cena wynajmu</th>
              <th>Zdjęcie</th>
              <th>Akcje</th>
            </tr>
          </thead>
          <tbody>
            {cars.map((car) => (
              <tr key={car._id}>
                <td>{car.make}</td>
                <td>{car.model}</td>
                <td>{car.year}</td>
                <td>{car.color}</td>
                <td>{car.fuelType}</td>
                <td>{car.engineCapacity}</td>
                <td>{car.rentalPrice}</td>
                <td>
                  <img
                    src={`http://localhost:5000${car.carImageUrl}`}
                    alt={car.make}
                    style={{ width: "100px" }}
                  />
                </td>
                <td>
                  <button onClick={() => onEdit(car)} className="btn-edit">
                    Edytuj
                  </button>
                  <button
                    onClick={() => onDelete(car._id)}
                    className="btn-delete"
                  >
                    Usuń
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
};

export default CarTable;
