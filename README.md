# Healthcare Management Application

A beginner-friendly Healthcare Management Application built with **ASP.NET Core Web API (.NET 9)**, **React (Vite)**, **Entity Framework Core**, and **SQL Server**, featuring role-based authentication and a **Front Desk** module with **Google Gemini AI** patient registration.

---

## Project Structure

- `Healthcare.Domain/` — Core domain entities (`Role`, `User`, `Patient`, `PreAuthorization`)
- `Healthcare.Application/` — DTOs, repository/service interfaces, and application services
- `Healthcare.Infrastructure/` — EF Core `AppDbContext`, `DbSeeder`, repositories, JWT helpers, and `GeminiService`
- `Healthcare.Api/` — Thin REST API controllers, `Program.cs`, and JWT authentication setup
- `healthcare-ui/` — React + Vite frontend
- `Database/` — Idempotent SQL Server schema and role seed scripts (`01_CreateSchema.sql`, `02_SeedRoles.sql`)

---

## Prerequisites

- [.NET 9 SDK](https://dotnet.microsoft.com/) (9.0.x)
- [Node.js](https://nodejs.org/) (v18+ recommended)
- SQL Server (local or remote instance)

---

## Setup Instructions

### 1. Database Setup

Run the SQL scripts in `Database/` in order against your SQL Server database:

1. `Database/01_CreateSchema.sql` — Creates the `hc` schema and tables (`Roles`, `Users`, `Patients`, `PreAuthorizations`)
2. `Database/02_SeedRoles.sql` — Seeds the 4 roles (`Admin`, `Doctor`, `Patient`, `Front Desk`)

*(Note: On API startup, `DbSeeder.SeedAsync` also seeds default demo users and sample records if the tables are empty.)*

### 2. Configure Secrets (.NET User Secrets)

Never put real database passwords, JWT keys, or API keys in `appsettings.json`. Configure them using `.NET User Secrets`:

```powershell
cd Healthcare.Api
dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=YOUR_SERVER;Database=YOUR_DB;User Id=YOUR_USER;Password=YOUR_PASSWORD;TrustServerCertificate=True;Encrypt=True;"
dotnet user-secrets set "Jwt:Key" "YOUR_STRONG_JWT_SIGNING_KEY_AT_LEAST_32_CHARS"
dotnet user-secrets set "Gemini:ApiKey" "YOUR_GEMINI_API_KEY"
```

### 3. Run the Backend (.NET 9 API)

```powershell
cd Healthcare.Api
dotnet run --launch-profile http
```

The API listens on `http://localhost:5227`.

### 4. Run the Frontend (React + Vite)

```powershell
cd healthcare-ui
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser.

---

## Roles & Features

- **Roles**: `Admin`, `Doctor`, `Patient`, `Front Desk`
- **Front Desk Module**:
  - **Dashboard**: Registration & pre-authorization statistics and recent activity
  - **Patient Registration**: Manual registration form and Gemini AI-powered text extraction
  - **Patient Demographics**: Searchable patient list (Name, Patient ID, Phone), View details (with Age), and Edit/Update
  - **Pre-Authorization**: Submit insurance pre-authorization requests (`PA-100X`) and view status
- **Admin, Doctor, Patient**: Role-protected placeholder dashboards ready for future modules
