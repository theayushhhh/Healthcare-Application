import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import AlertDialog from "../components/AlertDialog";
import PatientTable from "../components/PatientTable";
import RegistrationForm from "../components/RegistrationForm";
import { getPatients, updatePatient } from "../services/api";

function calculateAge(dateOfBirth) {
  if (!dateOfBirth) return "-";
  const dob = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age >= 0 ? `${age} yrs` : "-";
}

function PatientDemographicsPage() {
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [editingPatient, setEditingPatient] = useState(null);
  const [editValues, setEditValues] = useState(null);
  const [saving, setSaving] = useState(false);
  const [dialog, setDialog] = useState({ open: false, type: "error", title: "", message: "" });

  useEffect(() => {
    loadPatients("");
  }, []);

  async function loadPatients(term) {
    try {
      setLoading(true);
      const data = await getPatients(term);
      setPatients(data);
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Load Failed",
        message: err.message || "Failed to load patients.",
      });
    } finally {
      setLoading(false);
    }
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    loadPatients(searchTerm);
  }

  function handleClearSearch() {
    setSearchTerm("");
    loadPatients("");
  }

  function openEditModal(patient) {
    setEditingPatient(patient);
    setEditValues({
      firstName: patient.firstName || "",
      lastName: patient.lastName || "",
      dateOfBirth: patient.dateOfBirth ? patient.dateOfBirth.slice(0, 10) : "",
      gender: patient.gender || "",
      phone: patient.phone || "",
      email: patient.email || "",
      address: patient.address || "",
      city: patient.city || "",
      state: patient.state || "",
      postalCode: patient.postalCode || "",
      emergencyContactName: patient.emergencyContactName || "",
      emergencyContactNumber: patient.emergencyContactNumber || "",
    });
  }

  function handleEditChange(e) {
    const { name, value } = e.target;
    setEditValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleUpdatePatient() {
    try {
      setSaving(true);
      await updatePatient(editingPatient.id, editValues);
      const updatedCode = editingPatient.patientCode;
      const updatedName = `${editValues.firstName} ${editValues.lastName}`;
      setEditingPatient(null);
      setEditValues(null);
      await loadPatients(searchTerm);
      setDialog({
        open: true,
        type: "success",
        title: "Patient Updated",
        message: `Updated details for ${updatedName} (${updatedCode}).`,
      });
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Update Failed",
        message: err.message || "Failed to update patient.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Registered Patients</h2>
        </div>

        <form className="search-bar" onSubmit={handleSearchSubmit}>
          <input
            type="text"
            className="form-input"
            style={{ flex: 1 }}
            placeholder="Search by Name, Patient ID, or Phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            <Search size={16} />
            <span>Search</span>
          </button>
          {searchTerm && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleClearSearch}
            >
              Reset
            </button>
          )}
        </form>

        {loading ? (
          <p style={{ color: "#64748b" }}>Loading patients...</p>
        ) : (
          <PatientTable
            patients={patients}
            onView={(patient) => setSelectedPatient(patient)}
            onEdit={(patient) => openEditModal(patient)}
          />
        )}
      </div>

      {selectedPatient && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h2 className="card-title">
                Patient Details — {selectedPatient.patientCode}
              </h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedPatient(null)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="form-grid">
              <div>
                <strong>Full Name:</strong> {selectedPatient.firstName}{" "}
                {selectedPatient.lastName}
              </div>
              <div>
                <strong>Date of Birth:</strong>{" "}
                {selectedPatient.dateOfBirth
                  ? selectedPatient.dateOfBirth.slice(0, 10)
                  : "-"}{" "}
                ({calculateAge(selectedPatient.dateOfBirth)})
              </div>
              <div>
                <strong>Gender:</strong> {selectedPatient.gender}
              </div>
              <div>
                <strong>Phone:</strong> {selectedPatient.phone}
              </div>
              <div>
                <strong>Email:</strong> {selectedPatient.email || "Not provided"}
              </div>
              <div>
                <strong>City / State:</strong> {selectedPatient.city},{" "}
                {selectedPatient.state}
              </div>
              <div className="full-width">
                <strong>Address:</strong> {selectedPatient.address},{" "}
                {selectedPatient.postalCode}
              </div>
              <div>
                <strong>Emergency Contact:</strong>{" "}
                {selectedPatient.emergencyContactName}
              </div>
              <div>
                <strong>Emergency Phone:</strong>{" "}
                {selectedPatient.emergencyContactNumber}
              </div>
            </div>
          </div>
        </div>
      )}

      {editingPatient && editValues && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h2 className="card-title">
                Edit Patient — {editingPatient.patientCode}
              </h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setEditingPatient(null);
                  setEditValues(null);
                }}
              >
                <X size={16} />
              </button>
            </div>

            <RegistrationForm
              formValues={editValues}
              onChange={handleEditChange}
              onSubmit={handleUpdatePatient}
              submitLabel="Update Patient"
              submitting={saving}
            />
          </div>
        </div>
      )}

      <AlertDialog
        open={dialog.open}
        type={dialog.type}
        title={dialog.title}
        message={dialog.message}
        onClose={() => setDialog({ open: false, type: "error", title: "", message: "" })}
      />
    </div>
  );
}

export default PatientDemographicsPage;
