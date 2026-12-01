"use client";
import { useState } from "react";
export default function EventObject() {
  const [event, setEvent] = useState<Record<string, unknown> | null>(null);
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    setEvent({ type: e.type, button: e.button, clientX: e.clientX, clientY: e.clientY, target: e.currentTarget.id });
  };
  return (
    <div id="wd-event-object">
      <h3>Event Object</h3>
      <button onClick={handleClick} id="wd-display-event-obj-click">Display Event Object</button>
      <pre>{JSON.stringify(event, null, 2)}</pre>
      <hr />
    </div>
  );
}
