import { useEffect, useState } from "react";
import AlertDialog from "../components/AlertDialog";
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
  const [dialog, setDialog] = useState({ open: false, type: "success", title: "", message: "" });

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
      setDialog({
        open: true,
        type: "error",
        title: "Load Failed",
        message: err.message || "Failed to load pre-authorization data.",
      });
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
    } else if (formValues.insuranceProvider.trim().length < 2) {
      newErrors.insuranceProvider = "Insurance provider must be at least 2 characters.";
    }

    if (!formValues.policyNumber.trim()) {
      newErrors.policyNumber = "Policy number is required.";
    } else if (formValues.policyNumber.trim().length < 3) {
      newErrors.policyNumber = "Policy number must be at least 3 characters.";
    }

    if (!formValues.memberId.trim()) {
      newErrors.memberId = "Member ID is required.";
    } else if (formValues.memberId.trim().length < 3) {
      newErrors.memberId = "Member ID must be at least 3 characters.";
    }

    if (!formValues.diagnosisInformation.trim()) {
      newErrors.diagnosisInformation = "Diagnosis information is required.";
    } else if (formValues.diagnosisInformation.trim().length < 5) {
      newErrors.diagnosisInformation = "Please enter at least 5 characters for diagnosis.";
    }

    if (!formValues.requestedProcedure.trim()) {
      newErrors.requestedProcedure = "Requested procedure is required.";
    } else if (formValues.requestedProcedure.trim().length < 3) {
      newErrors.requestedProcedure = "Requested procedure must be at least 3 characters.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);
      const created = await createPreAuthorization({
        ...formValues,
        patientId: Number(formValues.patientId),
      });

      setFormValues(emptyPreAuthForm);
      setErrors({});
      setRequests((prev) => [created, ...prev]);
      setDialog({
        open: true,
        type: "success",
        title: "Request Submitted",
        message: `Pre-Authorization request submitted! Request Number: ${created.requestNumber}`,
      });
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Submission Failed",
        message: err.message || "Failed to submit pre-authorization request.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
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

      <AlertDialog
        open={dialog.open}
        type={dialog.type}
        title={dialog.title}
        message={dialog.message}
        onClose={() => setDialog({ open: false, type: "success", title: "", message: "" })}
      />
    </div>
  );
}

export default PreAuthorizationPage;
