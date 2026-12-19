import { useState } from "react";

function RegistrationForm({
  formValues,
  onChange,
  onSubmit,
  submitLabel = "Save Patient",
  submitting = false,
  ageHint = "",
  missingFields = {},
  onReset,
}) {
  const [errors, setErrors] = useState({});
  const todayStr = new Date().toISOString().split("T")[0];

  function validateForm() {
    const newErrors = {};
    const namePattern = /^[A-Za-z\s]+$/;
    const phonePattern = /^\d{10}$/;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const postalPattern = /^\d{5,10}$/;

    if (!formValues.firstName.trim()) {
      newErrors.firstName = "First name is required.";
    } else if (formValues.firstName.trim().length < 2) {
      newErrors.firstName = "First name must be at least 2 characters.";
    } else if (!namePattern.test(formValues.firstName.trim())) {
      newErrors.firstName = "First name must contain only alphabets (no numbers or special characters).";
    }

    if (!formValues.lastName.trim()) {
      newErrors.lastName = "Last name is required.";
    } else if (formValues.lastName.trim().length < 2) {
      newErrors.lastName = "Last name must be at least 2 characters.";
    } else if (!namePattern.test(formValues.lastName.trim())) {
      newErrors.lastName = "Last name must contain only alphabets (no numbers or special characters).";
    }

    if (!formValues.dateOfBirth) {
      newErrors.dateOfBirth = "Date of birth is required.";
    } else if (formValues.dateOfBirth > todayStr) {
      newErrors.dateOfBirth = "Date of birth cannot be in the future.";
    }

    if (!formValues.gender) {
      newErrors.gender = "Gender is required.";
    }

    const cleanPhone = formValues.phone.replace(/\s+/g, "");
    if (!cleanPhone) {
      newErrors.phone = "Phone number is required.";
    } else if (!phonePattern.test(cleanPhone)) {
      newErrors.phone = "Phone number must be exactly 10 digits (numbers only).";
    }

    if (formValues.email && formValues.email.trim()) {
      if (!emailPattern.test(formValues.email.trim())) {
        newErrors.email = "Please enter a valid email address.";
      }
    }

    if (!formValues.address.trim()) {
      newErrors.address = "Address is required.";
    } else if (formValues.address.trim().length < 4) {
      newErrors.address = "Address must be at least 4 characters.";
    }

    if (!formValues.city.trim()) {
      newErrors.city = "City is required.";
    } else if (formValues.city.trim().length < 2) {
      newErrors.city = "City must be at least 2 characters.";
    }

    if (!formValues.state.trim()) {
      newErrors.state = "State is required.";
    } else if (formValues.state.trim().length < 2) {
      newErrors.state = "State must be at least 2 characters.";
    }

    if (!formValues.postalCode.trim()) {
      newErrors.postalCode = "Postal code is required.";
    } else if (!postalPattern.test(formValues.postalCode.trim())) {
      newErrors.postalCode = "Enter a valid 5 to 10 digit postal code.";
    }

    if (!formValues.emergencyContactName.trim()) {
      newErrors.emergencyContactName = "Emergency contact name is required.";
    } else if (formValues.emergencyContactName.trim().length < 2) {
      newErrors.emergencyContactName = "Name must be at least 2 characters.";
    } else if (!namePattern.test(formValues.emergencyContactName.trim())) {
      newErrors.emergencyContactName = "Contact name must contain only alphabets.";
    }

    const cleanEmergencyPhone = formValues.emergencyContactNumber.replace(/\s+/g, "");
    if (!cleanEmergencyPhone) {
      newErrors.emergencyContactNumber = "Emergency contact number is required.";
    } else if (!phonePattern.test(cleanEmergencyPhone)) {
      newErrors.emergencyContactNumber = "Emergency contact number must be exactly 10 digits (numbers only).";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleLettersOnly(e) {
    const cleaned = e.target.value.replace(/[^A-Za-z\s]/g, "");
    onChange({ target: { name: e.target.name, value: cleaned } });
  }

  function handleDigitsOnly(e) {
    const cleaned = e.target.value.replace(/\D/g, "").slice(0, 10);
    onChange({ target: { name: e.target.name, value: cleaned } });
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    if (validateForm()) {
      onSubmit();
    }
  }

  return (
    <form onSubmit={handleFormSubmit} noValidate>
      <div className="form-section">
        <h3 className="form-section-title">Patient Personal Information</h3>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">
              First Name <span className="required-star">*</span>
              {missingFields.firstName && <span className="not-found-badge">Not found</span>}
            </label>
            <input
              type="text"
              name="firstName"
              className="form-input"
              value={formValues.firstName}
              onChange={handleLettersOnly}
              placeholder="Enter first name"
            />
            {errors.firstName && <span className="field-error">{errors.firstName}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">
              Last Name <span className="required-star">*</span>
              {missingFields.lastName && <span className="not-found-badge">Not found</span>}
            </label>
            <input
              type="text"
              name="lastName"
              className="form-input"
              value={formValues.lastName}
              onChange={handleLettersOnly}
              placeholder="Enter last name"
            />
            {errors.lastName && <span className="field-error">{errors.lastName}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">
              Date of Birth <span className="required-star">*</span>
              {missingFields.dateOfBirth && <span className="not-found-badge">Not found</span>}
            </label>
            <input
              type="date"
              name="dateOfBirth"
              max={todayStr}
              className="form-input"
              value={formValues.dateOfBirth}
              onChange={onChange}
            />
            {ageHint && (
              <span className="field-hint">
                AI detected age: {ageHint} years. Please confirm exact Date of Birth.
              </span>
            )}
            {errors.dateOfBirth && (
              <span className="field-error">{errors.dateOfBirth}</span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">
              Gender <span className="required-star">*</span>
              {missingFields.gender && <span className="not-found-badge">Not found</span>}
            </label>
            <select
              name="gender"
              className="form-select"
              value={formValues.gender}
              onChange={onChange}
            >
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            {errors.gender && <span className="field-error">{errors.gender}</span>}
          </div>
        </div>
      </div>

      <div className="form-section">
        <h3 className="form-section-title">Contact Information</h3>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">
              Phone <span className="required-star">*</span>
              {missingFields.phone && <span className="not-found-badge">Not found</span>}
            </label>
            <input
              type="text"
              name="phone"
              inputMode="numeric"
              maxLength={10}
              className="form-input"
              value={formValues.phone}
              onChange={handleDigitsOnly}
              placeholder="10 digit phone number"
            />
            {errors.phone && <span className="field-error">{errors.phone}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">
              Email
              {missingFields.email && <span className="not-found-badge">Not found</span>}
            </label>
            <input
              type="email"
              name="email"
              className="form-input"
              value={formValues.email}
              onChange={onChange}
              placeholder="Enter email address (optional)"
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>
        </div>
      </div>

      <div className="form-section">
        <h3 className="form-section-title">Address Information</h3>
        <div className="form-grid">
          <div className="form-group full-width">
            <label className="form-label">
              Address <span className="required-star">*</span>
              {missingFields.address && <span className="not-found-badge">Not found</span>}
            </label>
            <input
              type="text"
              name="address"
              className="form-input"
              value={formValues.address}
              onChange={onChange}
              placeholder="Street address"
            />
            {errors.address && <span className="field-error">{errors.address}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">
              City <span className="required-star">*</span>
              {missingFields.city && <span className="not-found-badge">Not found</span>}
            </label>
            <input
              type="text"
              name="city"
              className="form-input"
              value={formValues.city}
              onChange={onChange}
              placeholder="City"
            />
            {errors.city && <span className="field-error">{errors.city}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">
              State <span className="required-star">*</span>
              {missingFields.state && <span className="not-found-badge">Not found</span>}
            </label>
            <input
              type="text"
              name="state"
              className="form-input"
              value={formValues.state}
              onChange={onChange}
              placeholder="State"
            />
            {errors.state && <span className="field-error">{errors.state}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">
              Postal Code <span className="required-star">*</span>
              {missingFields.postalCode && <span className="not-found-badge">Not found</span>}
            </label>
            <input
              type="text"
              name="postalCode"
              className="form-input"
              value={formValues.postalCode}
              onChange={onChange}
              placeholder="Postal code"
            />
            {errors.postalCode && (
              <span className="field-error">{errors.postalCode}</span>
            )}
          </div>
        </div>
      </div>

      <div className="form-section">
        <h3 className="form-section-title">Emergency Contact Information</h3>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">
              Contact Name <span className="required-star">*</span>
            </label>
            <input
              type="text"
              name="emergencyContactName"
              className="form-input"
              value={formValues.emergencyContactName}
              onChange={handleLettersOnly}
              placeholder="Emergency contact person"
            />
            {errors.emergencyContactName && (
              <span className="field-error">{errors.emergencyContactName}</span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">
              Contact Number <span className="required-star">*</span>
            </label>
            <input
              type="text"
              name="emergencyContactNumber"
              inputMode="numeric"
              maxLength={10}
              className="form-input"
              value={formValues.emergencyContactNumber}
              onChange={handleDigitsOnly}
              placeholder="10 digit emergency phone"
            />
            {errors.emergencyContactNumber && (
              <span className="field-error">{errors.emergencyContactNumber}</span>
            )}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: "10px" }}>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Saving..." : submitLabel}
        </button>
        {onReset && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setErrors({});
              onReset();
            }}
            disabled={submitting}
          >
            Clear Form
          </button>
        )}
      </div>
    </form>
  );
}

export default RegistrationForm;
