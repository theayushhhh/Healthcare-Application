import { useEffect, useState } from "react";
import AlertDialog from "../components/AlertDialog";
import {
  addHrmsSalaryComponent,
  deleteHrmsSalaryComponent,
  getHrmsSalarySetup,
  resetHrmsSalarySetup,
  updateHrmsSalarySetup,
} from "../services/api";

function AdminSalarySetupPage() {
  const [config, setConfig] = useState(null);
  const [components, setComponents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [compForm, setCompForm] = useState({ name: "", type: "E", mode: "fix", value: "" });
  const [compError, setCompError] = useState("");
  const [dialog, setDialog] = useState({ open: false, type: "success", title: "", message: "" });

  useEffect(() => {
    loadSetup();
  }, []);

  async function loadSetup() {
    try {
      setLoading(true);
      const res = await getHrmsSalarySetup();
      setConfig(res.config);
      setComponents(res.components);
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Load Failed",
        message: err.message || "Failed to load salary setup.",
      });
    } finally {
      setLoading(false);
    }
  }

  function handleFieldChange(field, val) {
    setConfig((prev) => ({
      ...prev,
      [field]: val,
    }));
  }

  async function handleSaveRules(e) {
    e.preventDefault();

    if (Number(config.basicPercent) + Number(config.hraPercent) > 100) {
      setDialog({
        open: true,
        type: "error",
        title: "Validation Error",
        message: "Basic % + HRA % cannot exceed 100%.",
      });
      return;
    }

    try {
      setSaving(true);
      await updateHrmsSalarySetup(config);
      setDialog({
        open: true,
        type: "success",
        title: "Rules Saved",
        message: "Salary structure and statutory rules updated in SQL Server.",
      });
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Save Failed",
        message: err.message || "Could not save salary rules.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    try {
      const res = await resetHrmsSalarySetup();
      setConfig(res);
      setDialog({
        open: true,
        type: "success",
        title: "Reset Complete",
        message: "Salary rules reset to default values.",
      });
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Reset Failed",
        message: err.message || "Could not reset salary rules.",
      });
    }
  }

  async function handleAddComponent() {
    setCompError("");
    const valNum = Number(compForm.value);

    if (!compForm.name.trim() || compForm.name.trim().length < 2) {
      setCompError("Component name must be at least 2 characters.");
      return;
    }
    if (!valNum || valNum <= 0) {
      setCompError("Value must be greater than 0.");
      return;
    }

    try {
      await addHrmsSalaryComponent({
        name: compForm.name.trim(),
        type: compForm.type,
        mode: compForm.mode,
        value: valNum,
      });
      setCompForm({ name: "", type: "E", mode: "fix", value: "" });
      await loadSetup();
      setDialog({
        open: true,
        type: "success",
        title: "Component Added",
        message: "New salary component added.",
      });
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Add Failed",
        message: err.message || "Could not add component.",
      });
    }
  }

  async function handleDeleteComponent(id) {
    try {
      await deleteHrmsSalaryComponent(id);
      await loadSetup();
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Delete Failed",
        message: err.message || "Could not remove component.",
      });
    }
  }

  if (loading || !config) {
    return <div className="card">Loading salary setup...</div>;
  }

  const specialPct = Number((100 - Number(config.basicPercent) - Number(config.hraPercent)).toFixed(2));

  return (
    <div>
      <form onSubmit={handleSaveRules}>
        <div className="dashboard-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Earnings Structure (% of Monthly Gross)</h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleReset}>
                Reset Defaults
              </button>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Basic (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="form-input"
                  value={config.basicPercent}
                  onChange={(e) => handleFieldChange("basicPercent", Number(e.target.value))}
                />
              </div>

              <div className="form-group">
                <label className="form-label">HRA (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="form-input"
                  value={config.hraPercent}
                  onChange={(e) => handleFieldChange("hraPercent", Number(e.target.value))}
                />
              </div>

              <div className="form-group full-width">
                <label className="form-label">Special Allowance (Balance %)</label>
                <input type="text" className="form-input" value={`${specialPct}%`} disabled />
                {specialPct < 0 && (
                  <span className="field-error">Basic + HRA exceed 100%.</span>
                )}
              </div>
            </div>

            <h3 className="form-section-title" style={{ marginTop: "20px" }}>
              Overtime & Night Shift
            </h3>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">OT Starts After (h/day)</label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  className="form-input"
                  value={config.otAfterHours}
                  onChange={(e) => handleFieldChange("otAfterHours", Number(e.target.value))}
                />
              </div>

              <div className="form-group">
                <label className="form-label">OT Multiplier (× hourly)</label>
                <input
                  type="number"
                  step="0.25"
                  min="0"
                  className="form-input"
                  value={config.otMultiplier}
                  onChange={(e) => handleFieldChange("otMultiplier", Number(e.target.value))}
                />
              </div>

              <div className="form-group full-width">
                <label className="form-label">Night Allowance (₹ / night)</label>
                <input
                  type="number"
                  min="0"
                  className="form-input"
                  value={config.nightAllowance}
                  onChange={(e) => handleFieldChange("nightAllowance", Number(e.target.value))}
                />
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="card-title" style={{ marginBottom: "14px" }}>
              Statutory Deductions
            </h2>

            <div className="form-section" style={{ padding: "12px", marginBottom: "12px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 600, marginBottom: "10px" }}>
                <input
                  type="checkbox"
                  checked={config.pfEnabled}
                  onChange={(e) => handleFieldChange("pfEnabled", e.target.checked)}
                />
                <span>Provident Fund (PF)</span>
              </label>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">PF Rate (% of Basic)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={config.pfPercent}
                    onChange={(e) => handleFieldChange("pfPercent", Number(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">PF Cap (₹ / month)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={config.pfCap}
                    onChange={(e) => handleFieldChange("pfCap", Number(e.target.value))}
                  />
                </div>
              </div>
            </div>

            <div className="form-section" style={{ padding: "12px", marginBottom: "12px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 600, marginBottom: "10px" }}>
                <input
                  type="checkbox"
                  checked={config.esiEnabled}
                  onChange={(e) => handleFieldChange("esiEnabled", e.target.checked)}
                />
                <span>ESI</span>
              </label>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">ESI Rate (%)</label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    className="form-input"
                    value={config.esiPercent}
                    onChange={(e) => handleFieldChange("esiPercent", Number(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Applies if Gross ≤ (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={config.esiLimit}
                    onChange={(e) => handleFieldChange("esiLimit", Number(e.target.value))}
                  />
                </div>
              </div>
            </div>

            <div className="form-section" style={{ padding: "12px", marginBottom: "12px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 600, marginBottom: "10px" }}>
                <input
                  type="checkbox"
                  checked={config.ptEnabled}
                  onChange={(e) => handleFieldChange("ptEnabled", e.target.checked)}
                />
                <span>Professional Tax (PT)</span>
              </label>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">PT Amount (₹ / month)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={config.ptAmount}
                    onChange={(e) => handleFieldChange("ptAmount", Number(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Applies if Earnings &gt; (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={config.ptMinEarnings}
                    onChange={(e) => handleFieldChange("ptMinEarnings", Number(e.target.value))}
                  />
                </div>
              </div>
            </div>

            <div className="form-section" style={{ padding: "12px", marginBottom: "14px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 600, marginBottom: "10px" }}>
                <input
                  type="checkbox"
                  checked={config.tdsEnabled}
                  onChange={(e) => handleFieldChange("tdsEnabled", e.target.checked)}
                />
                <span>Income Tax (TDS)</span>
              </label>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Standard Deduction (₹ / yr)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={config.standardDeduction}
                    onChange={(e) => handleFieldChange("standardDeduction", Number(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Cess (%)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={config.cessPercent}
                    onChange={(e) => handleFieldChange("cessPercent", Number(e.target.value))}
                  />
                </div>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving Rules..." : "Save Salary Rules"}
            </button>
          </div>
        </div>
      </form>

      <div className="card">
        <h2 className="card-title" style={{ marginBottom: "12px" }}>
          Additional Earnings & Deductions
        </h2>

        <div className="table-wrapper" style={{ marginBottom: "16px" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Component</th>
                <th>Type</th>
                <th>Calculation</th>
                <th>Value</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {components.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: "center", color: "#64748b" }}>
                    No custom components yet (e.g. Medical Allowance, Canteen Recovery).
                  </td>
                </tr>
              ) : (
                components.map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 500 }}>{c.name}</td>
                    <td>
                      <span className={`status-badge ${c.type === "E" ? "status-approved" : "status-rejected"}`}>
                        {c.type === "E" ? "Earning" : "Deduction"}
                      </span>
                    </td>
                    <td>{c.mode === "pct" ? "% of Gross" : "Fixed / month"}</td>
                    <td>{c.mode === "pct" ? `${c.value}%` : `₹${c.value}`}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ color: "#b91c1c" }}
                        onClick={() => handleDeleteComponent(c.id)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="form-grid" style={{ gridTemplateColumns: "1.5fr 1fr 1fr 1fr auto", alignItems: "end" }}>
          <div className="form-group">
            <label className="form-label">Component Name</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Medical allowance"
              value={compForm.name}
              onChange={(e) => setCompForm({ ...compForm, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Type</label>
            <select
              className="form-select"
              value={compForm.type}
              onChange={(e) => setCompForm({ ...compForm, type: e.target.value })}
            >
              <option value="E">Earning</option>
              <option value="D">Deduction</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Mode</label>
            <select
              className="form-select"
              value={compForm.mode}
              onChange={(e) => setCompForm({ ...compForm, mode: e.target.value })}
            >
              <option value="fix">Fixed ₹ / month</option>
              <option value="pct">% of gross</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Value</label>
            <input
              type="number"
              min="0"
              className="form-input"
              placeholder="0"
              value={compForm.value}
              onChange={(e) => setCompForm({ ...compForm, value: e.target.value })}
            />
          </div>

          <button type="button" className="btn btn-primary" onClick={handleAddComponent}>
            + Add
          </button>
        </div>
        {compError && <span className="field-error" style={{ display: "block", marginTop: "6px" }}>{compError}</span>}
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

export default AdminSalarySetupPage;
