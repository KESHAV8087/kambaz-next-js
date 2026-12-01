"use client";
import { useCounterStore } from "./useCounterStore";
export default function ZustandCounter() {
  const count = useCounterStore((state) => state.count);
  const increment = useCounterStore((state) => state.increment);
  const decrement = useCounterStore((state) => state.decrement);
  return (
    <div id="wd-zustand-counter">
      <h3>Zustand Counter: {count}</h3>
      <button onClick={increment} id="wd-zustand-counter-up">Up</button>{" "}
      <button onClick={decrement} id="wd-zustand-counter-down">Down</button>
      <hr />
    </div>
  );
}
