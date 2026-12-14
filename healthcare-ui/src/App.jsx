import { useState } from "react";
import LoginPage from "./pages/LoginPage";
import AppRoutes from "./routes/AppRoutes";

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  function handleLoginSuccess(loginData) {
    localStorage.setItem("token", loginData.token);
    const userInfo = {
      fullName: loginData.fullName,
      email: loginData.email,
      role: loginData.role,
    };
    localStorage.setItem("user", JSON.stringify(userInfo));
    setUser(userInfo);
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }

  if (!user) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return <AppRoutes user={user} onLogout={handleLogout} />;
}

export default App;
