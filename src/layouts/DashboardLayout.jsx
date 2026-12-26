import SeshatLogo from "../components/SeshatLogo";
import { NavLink } from "react-router-dom";
import "../styles/dashboard.css";

function DashboardLayout({ children }) {
  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <SeshatLogo />
        <nav className="sidebar-links">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/documentation">Documentation</NavLink>
          <NavLink to="/documentation/97155">97155 Protocol Modification</NavLink>
          <a href="#clinical-review">Clinical Review</a>
          <a href="#programs">Programs</a>
          <a href="#organizations">Organizations</a>
          <a href="#settings">Settings</a>
        </nav>
      </aside>
      <main className="dashboard-content">{children}</main>
    </div>
  );
}

export default DashboardLayout;
