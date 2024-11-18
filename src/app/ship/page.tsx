"use client";

import { useSelector, useDispatch } from "react-redux";
import { AppDispatch } from "@/lib/store";
import {
  decrement,
  increment,
  incrementByAmount,
  selectCounter,
} from "@/lib/store/slices/counterSlice";

export default function Home() {
  const count = useSelector(selectCounter);
  const dispatch = useDispatch<AppDispatch>();

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h1>Next.js with Redux Toolkit and TypeScript</h1>
      <h2>Count: {count}</h2>
      <button onClick={() => dispatch(increment())}>Increment</button>
      <button onClick={() => dispatch(decrement())}>Decrement</button>
      <button onClick={() => dispatch(incrementByAmount(5))}>
        Increment by 5
      </button>
    </div>
  );
}
