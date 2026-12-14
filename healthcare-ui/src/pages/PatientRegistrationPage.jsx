import { useState } from "react";
import { UserPlus, Sparkles } from "lucide-react";
import RegistrationForm from "../components/RegistrationForm";
import { createPatient, extractPatientWithAi } from "../services/api";

const emptyForm = {
  firstName: "",
  lastName: "",
  dateOfBirth: "",
  gender: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  state: "",
  postalCode: "",
  emergencyContactName: "",
  emergencyContactNumber: "",
};

function PatientRegistrationPage() {
  const [mode, setMode] = useState("manual");
  const [formValues, setFormValues] = useState(emptyForm);
  const [aiText, setAiText] = useState("");
  const [ageHint, setAgeHint] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  function handleInputChange(e) {
    const { name, value } = e.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleReset() {
    setFormValues(emptyForm);
    setAgeHint("");
    setSuccessMsg("");
    setErrorMsg("");
  }

  async function handleExtractAi() {
    setErrorMsg("");
    setSuccessMsg("");

    if (!aiText.trim()) {
      setErrorMsg("Please enter or paste patient details first.");
      return;
    }

    try {
      setExtracting(true);
      const extracted = await extractPatientWithAi(aiText);

      setFormValues((prev) => ({
        ...prev,
        firstName: extracted.firstName || "",
        lastName: extracted.lastName || "",
        dateOfBirth: extracted.dateOfBirth || "",
        gender: extracted.gender || "",
        phone: extracted.phone || "",
        email: extracted.email || "",
        address: extracted.address || "",
        city: extracted.city || "",
        state: extracted.state || "",
        postalCode: extracted.postalCode || "",
      }));

      setAgeHint(extracted.age || "");
      setSuccessMsg(
        "Patient details extracted! Please review and fill in any remaining required fields before saving."
      );
    } catch (err) {
      setErrorMsg(err.message || "Failed to extract patient details using Gemini AI.");
    } finally {
      setExtracting(false);
    }
  }

  async function handleSavePatient() {
    setErrorMsg("");
    setSuccessMsg("");

    try {
      setSaving(true);
      const created = await createPatient(formValues);
      setSuccessMsg(
        `Patient registered successfully! Assigned Patient ID: ${created.patientCode}`
      );
      setFormValues(emptyForm);
      setAgeHint("");
      setAiText("");
    } catch (err) {
      setErrorMsg(err.message || "Failed to save patient.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${mode === "manual" ? "active" : ""}`}
          onClick={() => {
            setMode("manual");
            setErrorMsg("");
            setSuccessMsg("");
          }}
        >
          <UserPlus size={16} />
          <span>Manual Registration</span>
        </button>
        <button
          type="button"
          className={`tab-btn ${mode === "ai" ? "active" : ""}`}
          onClick={() => {
            setMode("ai");
            setErrorMsg("");
            setSuccessMsg("");
          }}
        >
          <Sparkles size={16} />
          <span>AI Patient Registration (Gemini)</span>
        </button>
      </div>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

      {mode === "ai" && (
        <div className="card">
          <h2 className="card-title" style={{ marginBottom: "8px" }}>
            Extract Patient Details from Natural Language
          </h2>
          <p style={{ color: "#64748b", marginBottom: "12px", fontSize: "13px" }}>
            Example: &quot;My name is Rahul Sharma. I am 25 years old. I am male. My
            phone number is 9876543210. I live in Dehradun.&quot;
          </p>
          <div className="form-group" style={{ marginBottom: "12px" }}>
            <textarea
              rows="4"
              className="form-textarea"
              placeholder="Enter or paste patient information here..."
              value={aiText}
              onChange={(e) => setAiText(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleExtractAi}
            disabled={extracting}
          >
            <Sparkles size={16} />
            <span>{extracting ? "Extracting..." : "Extract Details with AI"}</span>
          </button>
        </div>
      )}

      <RegistrationForm
        formValues={formValues}
        onChange={handleInputChange}
        onSubmit={handleSavePatient}
        submitLabel="Register Patient"
        submitting={saving}
        ageHint={ageHint}
        onReset={handleReset}
      />
    </div>
  );
}

export default PatientRegistrationPage;
