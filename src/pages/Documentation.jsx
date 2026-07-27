import DashboardLayout from "../layouts/DashboardLayout";
import "../styles/documentation.css";
import {
validateSection
}
from "../features/validator/engine/validator";

import {
useState
}
from "react";


function Documentation() {


return (

<DashboardLayout>


<div className="documentation-header">

<h1>
Documentation Workspace
</h1>

<p>
Create accurate clinical documentation with real-time feedback.
</p>

</div>



<div className="session-info">


<input 
placeholder="Client Name"
/>


<input 
placeholder="Session Date"
/>


</div>




<div className="documentation-sections">


<DocumentSection

title="Clinical Status"

placeholder="Describe client arrival, setting events, and clinical observations..."

/>



<DocumentSection

title="Programs Run"

placeholder="List programs run during session..."

/>



<DocumentSection

title="Behaviors For Decrease"

placeholder="Document target behaviors and measurable data..."

/>



<DocumentSection

title="Session Summary"

placeholder="Summarize session events and progress..."

/>



<DocumentSection

title="Progress Towards Goals"

placeholder="Describe progress toward treatment goals..."

/>



</div>


</DashboardLayout>

)

}



function DocumentSection({
title,
placeholder
}){


const [text,setText]=useState("");

const feedback =
title==="Clinical Status"
?
validateSection(
"Clinical Status",
text
)
:
[];

console.log("Current text:", text);
console.log("Seshat feedback:", feedback);

console.log("TEXT:", text);
console.log("FEEDBACK:", feedback);


return (

<section className="document-section">


<div className="section-header">

<h2>
{title}
</h2>


<span>
Analyzing...
</span>


</div>



<textarea

placeholder={placeholder}

value={text}

onChange={
(e)=>setText(e.target.value)
}

/>



<div className="feedback-box">


{
feedback.length === 0

?

<p>
Start typing to receive Seshat feedback.
</p>


:

feedback.map((item,index)=>(


<div 
className="clinical-feedback"
key={index}
>


<h3>
{item.concept}
</h3>


<p>

<strong>Status:</strong>

{" "}

{
item.score >= 0.80
?
"✓ Meets Standard"
:
"⚠ Needs Improvement"
}

</p>


<p>

<strong>Confidence:</strong>

{" "}

{Math.round(item.score * 100)}%

</p>



<p>

<strong>Evaluation:</strong>

<br/>

{item.question}

</p>



{
!item.passed &&

<>

<p>

<strong>Evaluation:</strong>

<br/>

{item.question}

</p>

<p>
<strong>Clinical Review:</strong>
</p>


{
item.checks.map((check,index)=>(

<p key={index}>

{
check.passed
?
"✓"
:
"✗"
}

{" "}

{check.name}

{
!check.passed &&
<>
{" - "}
{check.feedback}
</>
}

</p>

))

}



{
item.score < 1 &&

<p>

<strong>Recommendation:</strong>

<br/>

{item.feedback}

</p>

}


<p>

<strong>Why this matters:</strong>

<br/>

{item.definition}

</p>


{
item.examples?.good &&

<p>

<strong>Example:</strong>

<br/>

{item.examples.good[0]}

</p>

}


</>

}


</div>


))

}


</div>



</section>

)

}



export default Documentation;