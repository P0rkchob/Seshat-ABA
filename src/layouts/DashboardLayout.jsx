import SeshatLogo from "../components/SeshatLogo";
import "../styles/dashboard.css";


function DashboardLayout({children}) {

  return (

    <div className="dashboard-container">


      <aside className="sidebar">


        <SeshatLogo />


        <nav className="sidebar-links">


          <a href="/dashboard">
            Dashboard
          </a>


        <a href="/documentation">
            Documentation
        </a>


          <a href="#">
            Clinical Review
          </a>


          <a href="#">
            Programs
          </a>


          <a href="#">
            Organizations
          </a>


          <a href="#">
            Settings
          </a>


        </nav>


      </aside>



      <main className="dashboard-content">

        {children}

      </main>


    </div>

  );

}


export default DashboardLayout;