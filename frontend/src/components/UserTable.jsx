import React from "react";

const UserTable = ({
  users,
  loading,
  loggedUserId,
  onDelete,
  onEdit,
  onAddUser,
}) => {
  return (
    <>
      <button className="btn-add-user" onClick={onAddUser}>
        Dodaj użytkownika
      </button>

      {loading ? (
        <p>Ładowanie użytkowników...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Imię</th>
              <th>Nazwisko</th>
              <th>Email</th>
              <th>Rola</th>
              <th>Akcje</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td>{user.firstName}</td>
                <td>{user.lastName}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td>
                  <button className="btn-edit" onClick={() => onEdit(user)}>
                    Edytuj
                  </button>
                  {user._id !== loggedUserId && (
                    <button
                      className="btn-delete"
                      onClick={() => onDelete(user._id)}
                    >
                      Usuń
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
};

export default UserTable;
