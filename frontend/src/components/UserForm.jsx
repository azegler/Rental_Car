import React from "react";

const UserForm = ({
  formData,
  isEditing,
  errors,
  onInputChange,
  onSubmit,
  onClose,
}) => {
  return (
    <div className="modal">
      <div className="modal-content">
        <h3>{isEditing ? "Edytuj użytkownika" : "Dodaj użytkownika"}</h3>
        <form onSubmit={onSubmit}>
          <label>Imię</label>
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={onInputChange}
            required
          />
          {errors.firstName && <p className="error">{errors.firstName}</p>}

          <label>Nazwisko</label>
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={onInputChange}
            required
          />
          {errors.lastName && <p className="error">{errors.lastName}</p>}

          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={onInputChange}
            required
          />
          {errors.email && <p className="error">{errors.email}</p>}

          <label>Hasło</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={onInputChange}
            required={!isEditing || formData.password}
          />
          {errors.password && <p className="error">{errors.password}</p>}
          <label>Rola</label>
          <select name="role" value={formData.role} onChange={onInputChange}>
            <option value="user">Użytkownik</option>
            <option value="admin">Admin</option>
          </select>

          <button className="btn-submit" type="submit">
            {isEditing ? "Zapisz użytkownika" : "Dodaj użytkownika"}
          </button>
          <button className="btn-close" type="button" onClick={onClose}>
            Zamknij
          </button>
        </form>
      </div>
    </div>
  );
};

export default UserForm;
