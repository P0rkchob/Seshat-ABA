import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import DashboardLayout from "./layouts/DashboardLayout";

import Home from "./pages/Home";
import About from "./pages/About";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Documentation from "./pages/Documentation";
import ProtocolModification from "./features/protocolModification/ProtocolModification";

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/documentation" element={<Documentation />} />
        <Route
          path="/documentation/97155"
          element={<DashboardLayout><ProtocolModification /></DashboardLayout>}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
