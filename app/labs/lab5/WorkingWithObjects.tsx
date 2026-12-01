"use client";
import { useState } from "react";
import { HTTP_SERVER } from "./server";

export default function WorkingWithObjects() {
  const ASSIGNMENT_API = `${HTTP_SERVER}/lab5/assignment`;
  const MODULE_API = `${HTTP_SERVER}/lab5/module`;
  const [title, setTitle] = useState("NodeJS Assignment");
  const [score, setScore] = useState("100");
  const [completed, setCompleted] = useState(false);
  const [moduleName, setModuleName] = useState("Introduction to RESTful Web APIs");
  const [moduleDescription, setModuleDescription] = useState("Build an HTTP server");
  return (
    <div id="wd-working-with-objects">
      <h3>Working With Objects</h3>

      <h4>Retrieving Objects</h4>
      <a id="wd-retrieve-assignments" href={ASSIGNMENT_API}>Get Assignment</a>

      <h4>Retrieving Properties</h4>
      <a id="wd-retrieve-assignment-title" href={`${ASSIGNMENT_API}/title`}>Get Title</a>

      <h4>Modifying Properties</h4>
      <input id="wd-assignment-title" value={title} onChange={(e) => setTitle(e.target.value)} />{" "}
      <a id="wd-update-assignment-title" href={`${ASSIGNMENT_API}/title/${title}`}>Update Title</a>
      <br />
      <input id="wd-assignment-score" type="number" value={score} onChange={(e) => setScore(e.target.value)} />{" "}
      <a id="wd-update-assignment-score" href={`${ASSIGNMENT_API}/score/${score}`}>Update Score</a>
      <br />
      <input id="wd-assignment-completed" type="checkbox" checked={completed} onChange={(e) => setCompleted(e.target.checked)} />{" "}
      <a id="wd-update-assignment-completed" href={`${ASSIGNMENT_API}/completed/${completed}`}>Update Completed</a>

      <h4>Retrieving the Module</h4>
      <a id="wd-retrieve-module" href={MODULE_API}>Get Module</a>{" "}
      <a id="wd-retrieve-module-name" href={`${MODULE_API}/name`}>Get Module Name</a>

      <h4>Modifying the Module</h4>
      <input id="wd-module-name" value={moduleName} onChange={(e) => setModuleName(e.target.value)} />{" "}
      <a id="wd-update-module-name" href={`${MODULE_API}/name/${moduleName}`}>Update Module Name</a>
      <br />
      <input id="wd-module-description" value={moduleDescription} onChange={(e) => setModuleDescription(e.target.value)} />{" "}
      <a id="wd-update-module-description" href={`${MODULE_API}/description/${moduleDescription}`}>Update Module Description</a>
      <hr />
    </div>
  );
}
