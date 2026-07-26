import SeshatLogo from "./SeshatLogo";


function Navbar(){

return(

<nav className="navbar">


<SeshatLogo />


<div className="nav-links">

<a href="/">
Home
</a>

<a href="/about">
About
</a>

<a href="/dashboard">
Platform
</a>

<a href="/login">
Login
</a>


<button>
Request Access
</button>


</div>


</nav>

)

}


export default Navbar;