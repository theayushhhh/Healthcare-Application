import { Eye, Pencil } from "lucide-react";

function calculateAge(dateOfBirth) {
  if (!dateOfBirth) return "-";
  const dob = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age >= 0 ? age : "-";
}

function PatientTable({ patients, onView, onEdit }) {
  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Patient ID</th>
            <th>Full Name</th>
            <th>Age</th>
            <th>Gender</th>
            <th>Phone</th>
            <th>City</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {patients.length === 0 ? (
            <tr>
              <td colSpan="7" style={{ textAlign: "center", color: "#64748b" }}>
                No matching patients found.
              </td>
            </tr>
          ) : (
            patients.map((patient) => (
              <tr key={patient.id}>
                <td>{patient.patientCode}</td>
                <td>
                  {patient.firstName} {patient.lastName}
                </td>
                <td>{calculateAge(patient.dateOfBirth)}</td>
                <td>{patient.gender}</td>
                <td>{patient.phone}</td>
                <td>{patient.city}</td>
                <td>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onView(patient)}
                    >
                      <Eye size={14} />
                      <span>View</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onEdit(patient)}
                    >
                      <Pencil size={14} />
                      <span>Edit</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default PatientTable;
