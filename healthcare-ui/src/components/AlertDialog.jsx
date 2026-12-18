import { AlertCircle, CheckCircle2, X } from "lucide-react";

function AlertDialog({ open, type = "error", title, message, onClose }) {
  if (!open) return null;

  const isSuccess = type === "success";

  return (
    <div className="modal-backdrop">
      <div className="alert-dialog-box">
        <div className="modal-header" style={{ borderBottom: "none", paddingBottom: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {isSuccess ? (
              <CheckCircle2 size={22} color="#16a34a" />
            ) : (
              <AlertCircle size={22} color="#dc2626" />
            )}
            <h3 className="card-title">{title || (isSuccess ? "Success" : "Error")}</h3>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={16} />
          </button>
        </div>

        <p className="alert-dialog-message">{message}</p>

        <div className="alert-dialog-actions">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            OK
          </button>
        </div>
      </div>
    </div>
  );
}

export default AlertDialog;
