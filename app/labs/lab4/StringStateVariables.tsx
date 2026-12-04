"use client";
import { useState } from "react";
export default function StringStateVariables() {
  const [firstName, setFirstName] = useState("Keshav");
  return (
    <div id="wd-string-state-variables">
      <h3>String State Variables</h3>
      <p>{firstName}</p>
      <input value={firstName} onChange={(e) => setFirstName(e.target.value)} />
      <hr />
    </div>
  );
}
