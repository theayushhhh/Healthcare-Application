import { useEffect, useState } from "react";
import {
  createPreAuthorization,
  getPatients,
  getPreAuthorizations,
} from "../services/api";

const emptyPreAuthForm = {
  patientId: "",
  insuranceProvider: "",
  policyNumber: "",
  memberId: "",
  diagnosisInformation: "",
  requestedProcedure: "",
  additionalNotes: "",
};

function PreAuthorizationPage() {
  const [patients, setPatients] = useState([]);
  const [requests, setRequests] = useState([]);
  const [formValues, setFormValues] = useState(emptyPreAuthForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    loadInitialData();
  }, []);

  async function loadInitialData() {
    try {
      setLoading(true);
      const [patientList, preAuthList] = await Promise.all([
        getPatients(),
        getPreAuthorizations(),
      ]);
      setPatients(patientList);
      setRequests(preAuthList);
    } catch (err) {
      setErrorMsg(err.message || "Failed to load pre-authorization data.");
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function validateForm() {
    const newErrors = {};
    if (!formValues.patientId) newErrors.patientId = "Please select a patient.";
    if (!formValues.insuranceProvider.trim()) {
      newErrors.insuranceProvider = "Insurance provider is required.";
    }
    if (!formValues.policyNumber.trim()) {
      newErrors.policyNumber = "Policy number is required.";
    }
    if (!formValues.memberId.trim()) {
      newErrors.memberId = "Member ID is required.";
    }
    if (!formValues.diagnosisInformation.trim()) {
      newErrors.diagnosisInformation = "Diagnosis information is required.";
    }
    if (!formValues.requestedProcedure.trim()) {
      newErrors.requestedProcedure = "Requested procedure is required.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSuccessMsg("");
    setErrorMsg("");

    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);
      const created = await createPreAuthorization({
        ...formValues,
        patientId: Number(formValues.patientId),
      });

      setSuccessMsg(
        `Pre-Authorization request submitted! Request Number: ${created.requestNumber}`
      );
      setFormValues(emptyPreAuthForm);
      setErrors({});
      setRequests((prev) => [created, ...prev]);
    } catch (err) {
      setErrorMsg(err.message || "Failed to submit pre-authorization request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

      <div className="card">
        <h2 className="card-title" style={{ marginBottom: "16px" }}>
          New Pre-Authorization Request
        </h2>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">
                Select Patient <span className="required-star">*</span>
              </label>
              <select
                name="patientId"
                className="form-select"
                value={formValues.patientId}
                onChange={handleChange}
              >
                <option value="">-- Choose a patient --</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.patientCode} - {p.firstName} {p.lastName}
                  </option>
                ))}
              </select>
              {errors.patientId && (
                <span className="field-error">{errors.patientId}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                Insurance Provider <span className="required-star">*</span>
              </label>
              <input
                type="text"
                name="insuranceProvider"
                className="form-input"
                placeholder="e.g. Star Health Insurance"
                value={formValues.insuranceProvider}
                onChange={handleChange}
              />
              {errors.insuranceProvider && (
                <span className="field-error">{errors.insuranceProvider}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                Policy Number <span className="required-star">*</span>
              </label>
              <input
                type="text"
                name="policyNumber"
                className="form-input"
                placeholder="Enter policy number"
                value={formValues.policyNumber}
                onChange={handleChange}
              />
              {errors.policyNumber && (
                <span className="field-error">{errors.policyNumber}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                Member ID <span className="required-star">*</span>
              </label>
              <input
                type="text"
                name="memberId"
                className="form-input"
                placeholder="Enter member ID"
                value={formValues.memberId}
                onChange={handleChange}
              />
              {errors.memberId && (
                <span className="field-error">{errors.memberId}</span>
              )}
            </div>

            <div className="form-group full-width">
              <label className="form-label">
                Diagnosis Information <span className="required-star">*</span>
              </label>
              <input
                type="text"
                name="diagnosisInformation"
                className="form-input"
                placeholder="Enter primary diagnosis"
                value={formValues.diagnosisInformation}
                onChange={handleChange}
              />
              {errors.diagnosisInformation && (
                <span className="field-error">{errors.diagnosisInformation}</span>
              )}
            </div>

            <div className="form-group full-width">
              <label className="form-label">
                Requested Procedure <span className="required-star">*</span>
              </label>
              <input
                type="text"
                name="requestedProcedure"
                className="form-input"
                placeholder="Enter requested medical procedure"
                value={formValues.requestedProcedure}
                onChange={handleChange}
              />
              {errors.requestedProcedure && (
                <span className="field-error">{errors.requestedProcedure}</span>
              )}
            </div>

            <div className="form-group full-width">
              <label className="form-label">Additional Notes</label>
              <textarea
                name="additionalNotes"
                rows="3"
                className="form-textarea"
                placeholder="Optional clinical or scheduling notes"
                value={formValues.additionalNotes}
                onChange={handleChange}
              />
            </div>
          </div>

          <div style={{ marginTop: "16px" }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Request"}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2 className="card-title" style={{ marginBottom: "14px" }}>
          Pre-Authorization Requests
        </h2>

        {loading ? (
          <p style={{ color: "#64748b" }}>Loading requests...</p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request #</th>
                  <th>Patient</th>
                  <th>Insurance Provider</th>
                  <th>Policy Number</th>
                  <th>Requested Procedure</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {requests.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center", color: "#64748b" }}>
                      No pre-authorization requests found.
                    </td>
                  </tr>
                ) : (
                  requests.map((req) => (
                    <tr key={req.id}>
                      <td>{req.requestNumber}</td>
                      <td>
                        {req.patientName} ({req.patientCode})
                      </td>
                      <td>{req.insuranceProvider}</td>
                      <td>{req.policyNumber}</td>
                      <td>{req.requestedProcedure}</td>
                      <td>
                        <span
                          className={`status-badge status-${req.status.toLowerCase()}`}
                        >
                          {req.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default PreAuthorizationPage;
