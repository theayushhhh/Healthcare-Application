import { useState } from "react";
import { UserPlus, Sparkles, Upload, X } from "lucide-react";
import AlertDialog from "../components/AlertDialog";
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
  const [imageBase64, setImageBase64] = useState("");
  const [imageMimeType, setImageMimeType] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [imageName, setImageName] = useState("");
  const [ageHint, setAgeHint] = useState("");
  const [missingFields, setMissingFields] = useState({});
  const [extracting, setExtracting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dialog, setDialog] = useState({ open: false, type: "success", title: "", message: "" });

  function handleInputChange(e) {
    const { name, value } = e.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (value && missingFields[name]) {
      setMissingFields((prev) => ({ ...prev, [name]: false }));
    }
  }

  function handleReset() {
    setFormValues(emptyForm);
    setAgeHint("");
    setMissingFields({});
  }

  function handleImageSelect(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setDialog({
        open: true,
        type: "error",
        title: "Invalid File",
        message: "Please select an image file (JPG, PNG, or WEBP).",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setDialog({
        open: true,
        type: "error",
        title: "File Too Large",
        message: "Image size must be 5 MB or less.",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      const base64Part = dataUrl.split(",")[1];
      setImageBase64(base64Part);
      setImageMimeType(file.type);
      setImagePreview(dataUrl);
      setImageName(file.name);
    };
    reader.readAsDataURL(file);
  }

  function clearImage() {
    setImageBase64("");
    setImageMimeType("");
    setImagePreview("");
    setImageName("");
  }

  async function handleExtractAi() {
    if (!aiText.trim() && !imageBase64) {
      setDialog({
        open: true,
        type: "error",
        title: "Input Required",
        message: "Please enter patient text or upload an ID image (Aadhaar, PAN, etc.).",
      });
      return;
    }

    try {
      setExtracting(true);
      const extracted = await extractPatientWithAi({
        text: aiText.trim() || null,
        imageBase64: imageBase64 || null,
        imageMimeType: imageMimeType || null,
      });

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

      const missing = {
        firstName: !extracted.firstName,
        lastName: !extracted.lastName,
        dateOfBirth: !extracted.dateOfBirth,
        gender: !extracted.gender,
        phone: !extracted.phone,
        email: !extracted.email,
        address: !extracted.address,
        city: !extracted.city,
        state: !extracted.state,
        postalCode: !extracted.postalCode,
      };
      setMissingFields(missing);
      setAgeHint(extracted.age || "");
      setDialog({
        open: true,
        type: "success",
        title: "Details Extracted",
        message: "Patient details extracted! Please review and fill in any remaining required fields before saving.",
      });
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "AI Extraction Failed",
        message: err.message || "Failed to extract patient details using Gemini AI.",
      });
    } finally {
      setExtracting(false);
    }
  }

  async function handleSavePatient() {
    try {
      setSaving(true);
      const created = await createPatient(formValues);
      setDialog({
        open: true,
        type: "success",
        title: "Patient Registered",
        message: `Patient registered successfully! Assigned Patient ID: ${created.patientCode}`,
      });
      setFormValues(emptyForm);
      setAgeHint("");
      setMissingFields({});
      setAiText("");
      clearImage();
    } catch (err) {
      setDialog({
        open: true,
        type: "error",
        title: "Registration Failed",
        message: err.message || "Failed to save patient.",
      });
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
            setMissingFields({});
          }}
        >
          <UserPlus size={16} />
          <span>Manual Registration</span>
        </button>
        <button
          type="button"
          className={`tab-btn ${mode === "ai" ? "active" : ""}`}
          onClick={() => setMode("ai")}
        >
          <Sparkles size={16} />
          <span>AI Patient Registration (Gemini)</span>
        </button>
      </div>

      {mode === "ai" && (
        <div className="card">
          <h2 className="card-title" style={{ marginBottom: "8px" }}>
            Extract Patient Details from Text or ID Image
          </h2>
          <p style={{ color: "#64748b", marginBottom: "14px", fontSize: "13px" }}>
            Upload an Aadhaar card, PAN card, or any document image showing Name, Gender, DOB, or Contact — or paste text below.
          </p>

          <div className="ai-upload-box">
            <label className="btn btn-secondary" style={{ cursor: "pointer" }}>
              <Upload size={16} />
              <span>Upload ID Image (Aadhaar / PAN / Slip)</span>
              <input
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleImageSelect}
              />
            </label>
            {imageName && (
              <div className="ai-preview-wrap">
                <img src={imagePreview} alt="Uploaded document" className="ai-preview-img" />
                <span style={{ fontSize: "13px", color: "#334155" }}>{imageName}</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={clearImage}
                >
                  <X size={14} />
                  <span>Remove</span>
                </button>
              </div>
            )}
          </div>

          <div className="form-group" style={{ marginBottom: "12px" }}>
            <textarea
              rows="3"
              className="form-textarea"
              placeholder='Or enter text, e.g. "My name is Rahul Sharma. I am 25 years old. Male. Phone: 9876543210. Dehradun."'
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
        missingFields={missingFields}
        onReset={handleReset}
      />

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

export default PatientRegistrationPage;
