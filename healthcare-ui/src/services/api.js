const API_BASE_URL = "http://localhost:5227/api";

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = "Bearer " + token;
  }
  return headers;
}

async function handleResponse(response) {
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    if (response.status === 401 && localStorage.getItem("token")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/";
      throw new Error("Session expired. Please sign in again.");
    }
    if (response.status === 403) {
      throw new Error("You do not have permission for this action.");
    }
    const message =
      (data && data.message) ||
      (data && data.title) ||
      `Server error (HTTP ${response.status}).`;
    throw new Error(message);
  }

  return data;
}

export async function loginUser(email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return handleResponse(response);
}

export async function getFrontDeskDashboard() {
  const response = await fetch(`${API_BASE_URL}/dashboard/frontdesk`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function getPatients(searchTerm = "") {
  const query = searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : "";
  const response = await fetch(`${API_BASE_URL}/patients${query}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function createPatient(patientData) {
  const response = await fetch(`${API_BASE_URL}/patients`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(patientData),
  });
  return handleResponse(response);
}

export async function updatePatient(id, patientData) {
  const response = await fetch(`${API_BASE_URL}/patients/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(patientData),
  });
  return handleResponse(response);
}

export async function extractPatientWithAi(payload) {
  const response = await fetch(`${API_BASE_URL}/airegistration/extract`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

export async function getPreAuthorizations() {
  const response = await fetch(`${API_BASE_URL}/preauthorization`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function createPreAuthorization(data) {
  const response = await fetch(`${API_BASE_URL}/preauthorization`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function getHrmsDashboard(payMonth = "2026-11") {
  const response = await fetch(`${API_BASE_URL}/hrms/dashboard?payMonth=${payMonth}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function getMyAttendance() {
  const response = await fetch(`${API_BASE_URL}/hrms/my-attendance`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function punchAttendance(action) {
  const response = await fetch(`${API_BASE_URL}/hrms/punch`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ action }),
  });
  return handleResponse(response);
}

export async function getHrmsAttendance(month = "2026-12") {
  const response = await fetch(`${API_BASE_URL}/hrms/attendance?month=${month}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function regularizeAttendance(employeeId, date, status) {
  const response = await fetch(`${API_BASE_URL}/hrms/attendance/regularize`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({ employeeId, date, status }),
  });
  return handleResponse(response);
}

export async function importHrmsAttendance(rows) {
  const response = await fetch(`${API_BASE_URL}/hrms/attendance/import`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(rows),
  });
  return handleResponse(response);
}

export async function getHrmsLeaves() {
  const response = await fetch(`${API_BASE_URL}/hrms/leaves`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function createHrmsLeave(data) {
  const response = await fetch(`${API_BASE_URL}/hrms/leaves`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function decideHrmsLeave(id, approve) {
  const response = await fetch(`${API_BASE_URL}/hrms/leaves/${id}/decision`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({ approve }),
  });
  return handleResponse(response);
}

export async function getHrmsEmployees() {
  const response = await fetch(`${API_BASE_URL}/hrms/employees`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function createHrmsEmployee(data) {
  const response = await fetch(`${API_BASE_URL}/hrms/employees`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function updateHrmsEmployee(id, data) {
  const response = await fetch(`${API_BASE_URL}/hrms/employees/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function getHrmsSalarySetup() {
  const response = await fetch(`${API_BASE_URL}/hrms/salary-setup`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function updateHrmsSalarySetup(data) {
  const response = await fetch(`${API_BASE_URL}/hrms/salary-setup`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function resetHrmsSalarySetup() {
  const response = await fetch(`${API_BASE_URL}/hrms/salary-setup/reset`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function addHrmsSalaryComponent(data) {
  const response = await fetch(`${API_BASE_URL}/hrms/salary-components`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function deleteHrmsSalaryComponent(id) {
  const response = await fetch(`${API_BASE_URL}/hrms/salary-components/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function getHrmsPayroll(month = "2026-11") {
  const response = await fetch(`${API_BASE_URL}/hrms/payroll?month=${month}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function updateHrmsPayrollStatus(month, status) {
  const response = await fetch(`${API_BASE_URL}/hrms/payroll/status`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({ month, status }),
  });
  return handleResponse(response);
}

export async function chatHrmsAi(message, history = []) {
  const response = await fetch(`${API_BASE_URL}/hrms/ai/chat`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ message, history }),
  });
  return handleResponse(response);
}

export async function getMyLeaves() {
  const response = await fetch(`${API_BASE_URL}/hrms/my-leaves`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function createMyLeave(payload) {
  const response = await fetch(`${API_BASE_URL}/hrms/my-leaves`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

export async function withdrawMyLeave(id) {
  const response = await fetch(`${API_BASE_URL}/hrms/my-leaves/${id}/withdraw`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}
