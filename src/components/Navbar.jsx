import { Link, NavLink } from "react-router-dom";
import SeshatLogo from "./SeshatLogo";

function Navbar() {
  return (
    <nav className="navbar" aria-label="Main navigation">
      <Link to="/" className="navbar-brand" aria-label="Seshat-ABA home">
        <SeshatLogo />
      </Link>

      <div className="nav-links">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/about">About</NavLink>
        <NavLink to="/dashboard">Platform</NavLink>
        <NavLink to="/login">Login</NavLink>
        <Link className="nav-request-access" to="/login">Request Access</Link>
      </div>
    </nav>
  );
}

export default Navbar;
