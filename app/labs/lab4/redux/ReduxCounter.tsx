"use client";
import { useDispatch, useSelector } from "react-redux";
import { increment, decrement, type RootState } from "./store";
export default function ReduxCounter() {
  const count = useSelector((state: RootState) => state.counterReducer.count);
  const dispatch = useDispatch();
  return (
    <div id="wd-redux-counter">
      <h3>Redux Counter: {count}</h3>
      <button onClick={() => dispatch(increment())} id="wd-redux-counter-up">Up</button>{" "}
      <button onClick={() => dispatch(decrement())} id="wd-redux-counter-down">Down</button>
      <hr />
    </div>
  );
}
