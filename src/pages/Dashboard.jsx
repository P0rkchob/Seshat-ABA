import { Link } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";


function Dashboard(){


return(

<DashboardLayout>


<section className="dashboard-header">


<h1>
Welcome back, Scribe.
</h1>


<p>
Your clinical documentation workspace.
</p>


</section>



<section className="dashboard-grid">


<div className="dashboard-card">


<h3>
Documentation Quality
</h3>


<div className="score">

92%

</div>


<p>
Based on clinical completeness
and documentation standards.
</p>


</div>




<div className="dashboard-card">


<h3>
Clinical Review
</h3>


<p>
No critical issues detected.
</p>


<ul>

<li>
✓ Observable language
</li>

<li>
✓ Measurable concepts
</li>

<li>
⚠ Missing setting events
</li>

</ul>


</div>



<div className="dashboard-card">


<h3>
Recent Sessions
</h3>


<p>
No sessions created yet.
</p>


<Link className="dashboard-create-link" to="/documentation">Create Documentation</Link>


</div>



</section>



</DashboardLayout>

)

}


export default Dashboard;