"use client";
export default function ChildStateComponent({
  counter,
  setCounter,
}: {
  counter: number;
  setCounter: (counter: number) => void;
}) {
  return (
    <div id="wd-child-state">
      <h4>Child counter: {counter}</h4>
      <button onClick={() => setCounter(counter + 1)}>Up</button>{" "}
      <button onClick={() => setCounter(counter - 1)}>Down</button>
    </div>
  );
}
