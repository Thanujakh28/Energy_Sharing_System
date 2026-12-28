import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Workspace from "./pages/Workspace";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import Blockchain from "./pages/Blockchain";
import Admin from "./pages/Admin";
import ProtectedRoute from "./components/ProtectedRoute";

const roleHome = (role) => role === "admin" ? "/admin" : role === "producer" ? "/producer/dashboard" : "/consumer/dashboard";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/workspace" element={<ProtectedRoute><Workspace /></ProtectedRoute>} />

      <Route path="/producer/dashboard" element={<ProtectedRoute allowedRoles={["producer", "admin"]}><Dashboard mode="producer" /></ProtectedRoute>} />
      <Route path="/producer/history" element={<ProtectedRoute allowedRoles={["producer", "admin"]}><History mode="producer" /></ProtectedRoute>} />
      <Route path="/producer/blockchain" element={<ProtectedRoute allowedRoles={["producer", "admin"]}><Blockchain mode="producer" /></ProtectedRoute>} />

      <Route path="/consumer/dashboard" element={<ProtectedRoute allowedRoles={["consumer", "admin"]}><Dashboard mode="consumer" /></ProtectedRoute>} />
      <Route path="/consumer/history" element={<ProtectedRoute allowedRoles={["consumer", "admin"]}><History mode="consumer" /></ProtectedRoute>} />
      <Route path="/consumer/blockchain" element={<ProtectedRoute allowedRoles={["consumer", "admin"]}><Blockchain mode="consumer" /></ProtectedRoute>} />

      <Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]}><Admin /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export { roleHome };
export default App;
