"use client";
function ChildButton({ theFunction }: { theFunction: () => void }) {
  return (
    <button onClick={theFunction} id="wd-click-passed-function">
      Invoke the Function
    </button>
  );
}
export default function PassingFunctions() {
  const sayHello = () => alert("Hello from a function passed as a prop");
  return (
    <div id="wd-passing-functions">
      <h3>Passing Functions</h3>
      <ChildButton theFunction={sayHello} />
      <hr />
    </div>
  );
}
