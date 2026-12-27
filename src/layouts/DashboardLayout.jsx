import { Link, NavLink } from "react-router-dom";
import SeshatLogo from "../components/SeshatLogo";
import "../styles/dashboard.css";

function DashboardLayout({ children }) {
  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <Link to="/" className="dashboard-brand" aria-label="Seshat-ABA home"><SeshatLogo /></Link>
        <nav className="sidebar-links" aria-label="Workspace navigation">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/documentation">Documentation</NavLink>
          <NavLink to="/documentation/97155">97155 Protocol Modification</NavLink>
          <NavLink to="/about">About Seshat</NavLink>
        </nav>
      </aside>
      <main className="dashboard-content">{children}</main>
    </div>
  );
}

export default DashboardLayout;
