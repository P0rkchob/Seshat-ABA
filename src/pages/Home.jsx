import { Link } from "react-router-dom";
import "../styles/home.css";
function Home() {
  return (
    <div>

      {/* Hero */}

      <section className="hero">

        <div className="hero-content">

          <p className="eyebrow">
            THE DIGITAL SCRIBE FOR ABA
          </p>

          <h1>
            Transform ABA Documentation
            With Clinical Intelligence
          </h1>

          <p>
            Seshat-ABA helps clinicians create
            accurate, measurable, and compliant
            documentation through intelligent
            feedback and validation.
          </p>


          <div className="hero-buttons">

            <Link className="home-action" to="/dashboard">Start Building</Link>

            <Link className="home-action secondary" to="/documentation">View Demo</Link>

          </div>

        </div>

<div className="hero-symbol">

<div className="seshat-emblem">

✦

</div>


<div className="emblem-text">

Keeper of Knowledge

</div>


</div>


      </section>


      {/* Features */}


      <section className="section">

        <h2>
          The Seshat System
        </h2>


        <div className="features">


          <Feature
            title="The Scribe"
            text="AI assisted documentation that helps clinicians improve clarity and completeness."
          />


          <Feature
            title="The Archive"
            text="Securely organize sessions, notes, and documentation history."
          />


          <Feature
            title="The Measure"
            text="Validate clinical concepts, measurable observations, and documentation standards."
          />


          <Feature
            title="The Temple"
            text="Customize documentation requirements for different ABA organizations."
          />


        </div>


      </section>



      {/* How it Works */}


      <section className="dark-section">


        <h2>
          How Seshat Works
        </h2>


        <div className="steps">


          <div>
            <span>01</span>
            <h3>Write</h3>
            <p>
              Create documentation naturally.
            </p>
          </div>


          <div>
            <span>02</span>
            <h3>Review</h3>
            <p>
              Receive clinical feedback instantly.
            </p>
          </div>


          <div>
            <span>03</span>
            <h3>Improve</h3>
            <p>
              Strengthen documentation quality.
            </p>
          </div>


        </div>


      </section>




      {/* Companies */}


      <section className="section">


        <h2>
          Built For Every ABA Organization
        </h2>


        <p>
          Each company can maintain its own
          validation standards, documentation
          requirements, and clinical expectations.
        </p>


        <div className="company-list">

          <div>CentralReach</div>
          <div>Catalyst</div>
          <div>Rethink</div>
          <div>Custom Organizations</div>

        </div>


      </section>




      {/* CTA */}


      <section className="cta">


        <h2>
          Build Better Documentation Today
        </h2>


        <Link className="home-action" to="/dashboard">Enter Seshat</Link>


      </section>


      <footer>

        © {new Date().getFullYear()} Seshat-ABA

      </footer>


    </div>
  );
}



function Feature({title, text}) {

  return (

    <div className="feature-card">

      <div className="symbol">
        ✦
      </div>

      <h3>
        {title}
      </h3>

      <p>
        {text}
      </p>

    </div>

  );

}


export default Home;