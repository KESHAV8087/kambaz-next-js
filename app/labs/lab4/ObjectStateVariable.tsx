"use client";
import { useState } from "react";
export default function ObjectStateVariable() {
  const [person, setPerson] = useState({ name: "Peter", age: 24, city: "Boston" });
  return (
    <div id="wd-object-state-variables">
      <h3>Object State Variables</h3>
      <pre>{JSON.stringify(person, null, 2)}</pre>
      <input value={person.name} onChange={(e) => setPerson({ ...person, name: e.target.value })} />
      <input
        type="number"
        value={person.age}
        onChange={(e) => setPerson({ ...person, age: parseInt(e.target.value) || 0 })}
      />
      <input value={person.city} onChange={(e) => setPerson({ ...person, city: e.target.value })} />
      <hr />
    </div>
  );
}
