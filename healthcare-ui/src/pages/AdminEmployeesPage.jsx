import { useEffect, useState } from "react";
import { Plus, Pencil, X } from "lucide-react";
import AlertDialog from "../components/AlertDialog";
import {
  createHrmsEmployee,
  getHrmsEmployees,
  getHrmsSalarySetup,
  updateHrmsEmployee,
} from "../services/api";

const DEPARTMENTS = ["Admin", "Front Desk", "Medical", "Nursing", "Pharmacy", "Diagnostics"];

const emptyEmployee = {
  fullName: "",
  designation: "",
  department: "Nursing",
  shift: "Day",
  monthlyGross: "30000",
};

function inr(num) {
  return "₹" + Math.round(num || 0).toLocaleString("en-IN");
}

function AdminEmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [config, setConfig] = useState({ basicPercent: 50, hraPercent: 20 });
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingEmpCode, setEditingEmpCode] = useState("");
  const [form, setForm] = useState(emptyEmployee);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [dialog, setDialog] = useState({ open: false, type: "success", title: "", message: "" });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [empList, setup] = await Promise.all([
        getHrmsEmployees(),
        getHrmsSalarySetup(),
      ]);
      setEmployees(empList);
      if (setup && setup.config) setConfig(setup.config);
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Load Failed",
        message: err.message || "Failed to load employees.",
      });
    } finally {
      setLoading(false);
    }
  }

  function openAdd() {
    setEditingId(null);
    setEditingEmpCode("");
    setForm(emptyEmployee);
    setErrors({});
    setShowModal(true);
  }

  function openEdit(emp) {
    setEditingId(emp.id);
    setEditingEmpCode(emp.empCode);
    setForm({
      fullName: emp.fullName,
      designation: emp.designation,
      department: emp.department,
      shift: emp.shift,
      monthlyGross: String(emp.monthlyGross),
    });
    setErrors({});
    setShowModal(true);
  }

  function validateForm() {
    const newErrors = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      newErrors.fullName = "Full name must be at least 2 characters.";
    }
    if (!form.designation.trim() || form.designation.trim().length < 2) {
      newErrors.designation = "Designation must be at least 2 characters.";
    }
    const gross = Number(form.monthlyGross);
    if (!gross || gross < 1000) {
      newErrors.monthlyGross = "Monthly gross must be at least ₹1,000.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      fullName: form.fullName.trim(),
      designation: form.designation.trim(),
      department: form.department,
      shift: form.shift,
      monthlyGross: Number(form.monthlyGross),
    };

    try {
      setSaving(true);
      if (editingId) {
        await updateHrmsEmployee(editingId, payload);
      } else {
        await createHrmsEmployee(payload);
      }
      setShowModal(false);
      await loadData();
      setDialog({
        open: true,
        type: "success",
        title: editingId ? "Employee Updated" : "Employee Added",
        message: `${payload.fullName} saved successfully.`,
      });
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Save Failed",
        message: err.message || "Could not save employee.",
      });
    } finally {
      setSaving(false);
    }
  }

  const specialPct = 100 - Number(config.basicPercent) - Number(config.hraPercent);
  const isAdminEmployee = editingEmpCode === "A101";

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Hospital Employees & Salary Structure</h2>
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <Plus size={16} />
            <span>Add Employee</span>
          </button>
        </div>

        {loading ? (
          <p style={{ color: "#64748b" }}>Loading employees...</p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Role</th>
                  <th>Shift</th>
                  <th>Monthly Gross</th>
                  <th>Basic</th>
                  <th>HRA</th>
                  <th>Special</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp.id}>
                    <td><span className="code-pill">{emp.empCode}</span></td>
                    <td style={{ fontWeight: 500 }}>{emp.fullName}</td>
                    <td>{emp.department}</td>
                    <td>{emp.designation}</td>
                    <td>{emp.shift}</td>
                    <td><strong>{inr(emp.monthlyGross)}</strong></td>
                    <td>{inr(emp.monthlyGross * config.basicPercent / 100)}</td>
                    <td>{inr(emp.monthlyGross * config.hraPercent / 100)}</td>
                    <td>{inr(emp.monthlyGross * specialPct / 100)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openEdit(emp)}
                      >
                        <Pencil size={14} />
                        <span>Edit</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-box" style={{ maxWidth: "540px" }}>
            <div className="modal-header">
              <h3 className="card-title">
                {editingId ? "Edit Employee" : "Add Employee"}
              </h3>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowModal(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave} noValidate>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">
                    Full Name <span className="required-star">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  />
                  {errors.fullName && <span className="field-error">{errors.fullName}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Designation (Role) <span className="required-star">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    disabled={isAdminEmployee}
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                  />
                  {isAdminEmployee && (
                    <span style={{ fontSize: "11px", color: "#64748b" }}>
                      Admin role cannot be edited.
                    </span>
                  )}
                  {errors.designation && <span className="field-error">{errors.designation}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Department</label>
                  <select
                    className="form-select"
                    disabled={isAdminEmployee}
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Shift</label>
                  <select
                    className="form-select"
                    value={form.shift}
                    onChange={(e) => setForm({ ...form, shift: e.target.value })}
                  >
                    <option value="Day">Day</option>
                    <option value="Night">Night</option>
                  </select>
                </div>

                <div className="form-group full-width">
                  <label className="form-label">
                    Monthly Gross (₹) <span className="required-star">*</span>
                  </label>
                  <input
                    type="number"
                    className="form-input"
                    value={form.monthlyGross}
                    onChange={(e) => setForm({ ...form, monthlyGross: e.target.value })}
                  />
                  {errors.monthlyGross && <span className="field-error">{errors.monthlyGross}</span>}
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "16px" }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving..." : "Save Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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

export default AdminEmployeesPage;
