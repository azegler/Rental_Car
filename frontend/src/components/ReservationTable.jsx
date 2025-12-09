import React, { useState, useEffect } from "react";
import { updateReservation } from "../api/admin";

const ReservationTable = ({
  reservations,
  loading,
  onDelete,
  onAddReservation,
}) => {
  const [editReservation, setEditReservation] = useState(null);
  const [status, setStatus] = useState("");
  const [reservationsData, setReservationsData] = useState(reservations);

  useEffect(() => {
    setReservationsData(reservations);
  }, [reservations]);

  if (loading) {
    return <p>Ładowanie rezerwacji...</p>;
  }

  if (!reservationsData || reservationsData.length === 0) {
    return <p>Brak rezerwacji do wyświetlenia.</p>;
  }

  const handleStatusChange = (e) => {
    setStatus(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (status && editReservation) {
      try {
        const statusToSend = status.toLowerCase();
        await updateReservation(editReservation._id, { status: statusToSend });

        setReservationsData((prevData) =>
          prevData.map((reservation) =>
            reservation._id === editReservation._id
              ? { ...reservation, status: statusToSend }
              : reservation
          )
        );

        alert("Status rezerwacji został zmieniony!");

        setEditReservation(null);
        setStatus("");
      } catch (error) {
        console.error("Błąd podczas aktualizowania statusu:", error.message);
        alert("Wystąpił błąd podczas zmiany statusu. Spróbuj ponownie.");
      }
    }
  };

  return (
    <>
      <h2>Rezerwacje</h2>
      <table className="table">
        <thead>
          <tr>
            <th>Imię klienta</th>
            <th>Email klienta</th>
            <th>Samochód</th>
            <th>Data rozpoczęcia</th>
            <th>Data zakończenia</th>
            <th>Status</th>
            <th>Akcje</th>
          </tr>
        </thead>
        <tbody>
          {reservationsData.map((reservation) => (
            <tr key={reservation._id}>
              <td>{reservation.clientName}</td>
              <td>{reservation.clientEmail}</td>
              <td>{reservation.carDetails}</td>
              <td>{reservation.startDate}</td>
              <td>{reservation.endDate}</td>
              <td>{reservation.status}</td>
              <td>
                <button
                  onClick={() => {
                    setEditReservation(reservation);
                    setStatus(reservation.status);
                  }}
                  className="btn-edit"
                >
                  Edytuj
                </button>
                <button
                  onClick={() => onDelete(reservation._id)}
                  className="btn-delete"
                >
                  Usuń
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {editReservation && (
        <div className="modal-overlay">
          <div className="modal-edit">
            <h3>Edytuj status rezerwacji</h3>
            <form onSubmit={handleSubmit}>
              <label htmlFor="status">Status:</label>
              <select
                id="status"
                value={status}
                onChange={handleStatusChange}
                required
              >
                <option value="">Wybierz status</option>
                <option value="Potwierdzona">Potwierdzona</option>
                <option value="Oczekująca">Oczekująca</option>
                <option value="Anulowana">Anulowana</option>
              </select>
              <button type="submit" className="btn-submit">
                Zapisz
              </button>
              <button
                type="button"
                className="btn-cancel"
                onClick={() => {
                  setEditReservation(null);
                  setStatus("");
                }}
              >
                Zamknij
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ReservationTable;
