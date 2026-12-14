function PatientDashboard({ user }) {
  return (
    <div className="card">
      <h2 className="card-title" style={{ marginBottom: "8px" }}>
        Patient Dashboard
      </h2>
      <p style={{ color: "#475569" }}>
        Welcome, {user.fullName}. This is the placeholder dashboard for the
        Patient role. Additional Patient modules will be added in a future
        phase.
      </p>
    </div>
  );
}

export default PatientDashboard;
