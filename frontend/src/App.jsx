import { Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Producer from "./pages/Producer";
import Consumer from "./pages/Consumer";
import Admin from "./pages/Admin";
import Blockchain from "./pages/Blockchain";
import History from "./pages/History";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Routes */}
      <Route
  path="/producer"
  element={
    <ProtectedRoute allowedRoles={["admin", "producer", "consumer"]}>
      <Producer />
    </ProtectedRoute>
  }
/>

<Route
  path="/consumer"
  element={
    <ProtectedRoute allowedRoles={["admin", "producer", "consumer"]}>
      <Consumer />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <Admin />
    </ProtectedRoute>
  }
/>

<Route
  path="/blockchain"
  element={
    <ProtectedRoute allowedRoles={["admin", "producer", "consumer"]}>
      <Blockchain />
    </ProtectedRoute>
  }
/>

<Route
  path="/history"
  element={
    <ProtectedRoute allowedRoles={["admin", "producer", "consumer"]}>
      <History />
    </ProtectedRoute>
  }
/>
    </Routes>
  );
}

export default App;