function UserProfilePage({ user }) {
  return (
    <div className="card" style={{ maxWidth: "560px" }}>
      <h2 className="card-title" style={{ marginBottom: "16px" }}>
        User Profile
      </h2>
      <div className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input
            type="text"
            className="form-input"
            value={user.fullName}
            readOnly
          />
        </div>
        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input type="text" className="form-input" value={user.email} readOnly />
        </div>
        <div className="form-group">
          <label className="form-label">Assigned Role</label>
          <input type="text" className="form-input" value={user.role} readOnly />
        </div>
      </div>
    </div>
  );
}

export default UserProfilePage;
