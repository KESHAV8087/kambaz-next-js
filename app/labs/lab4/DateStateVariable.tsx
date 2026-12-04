"use client";
import { useState } from "react";
const dateObjectToHtmlDateString = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
export default function DateStateVariable() {
  const [startDate, setStartDate] = useState(new Date(2026, 11, 1));
  return (
    <div id="wd-date-state-variables">
      <h3>Date State Variables</h3>
      <p>{dateObjectToHtmlDateString(startDate)}</p>
      <input
        type="date"
        value={dateObjectToHtmlDateString(startDate)}
        onChange={(e) => {
          const [y, m, d] = e.target.value.split("-").map(Number);
          if (y && m && d) setStartDate(new Date(y, m - 1, d));
        }}
      />
      <hr />
    </div>
  );
}
