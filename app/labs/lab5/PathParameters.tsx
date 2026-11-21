"use client";
import { useState } from "react";
import { HTTP_SERVER } from "./server";

export default function PathParameters() {
  const [a, setA] = useState("34");
  const [b, setB] = useState("23");
  return (
    <div id="wd-path-parameters">
      <h3>Path Parameters</h3>
      <input id="wd-path-parameter-a" type="number" value={a} onChange={(e) => setA(e.target.value)} />
      <input id="wd-path-parameter-b" type="number" value={b} onChange={(e) => setB(e.target.value)} />
      <br />
      <a id="wd-path-parameter-add" href={`${HTTP_SERVER}/lab5/add/${a}/${b}`}>Add {a} + {b}</a>{" "}
      <a id="wd-path-parameter-subtract" href={`${HTTP_SERVER}/lab5/subtract/${a}/${b}`}>Subtract {a} - {b}</a>{" "}
      <a id="wd-path-parameter-multiply" href={`${HTTP_SERVER}/lab5/multiply/${a}/${b}`}>Multiply {a} * {b}</a>{" "}
      <a id="wd-path-parameter-divide" href={`${HTTP_SERVER}/lab5/divide/${a}/${b}`}>Divide {a} / {b}</a>
      <hr />
    </div>
  );
}
