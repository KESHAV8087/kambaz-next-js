"use client";
import { useState } from "react";
import { HTTP_SERVER } from "../lab5/server";

export default function Connection() {
  const [status, setStatus] = useState("Click to read the connection status.");
  const read = async () => {
    try {
      const response = await fetch(`${HTTP_SERVER}/lab6/status`);
      setStatus(JSON.stringify(await response.json(), null, 2));
    } catch (e) {
      setStatus(`Could not reach ${HTTP_SERVER}: ${e instanceof Error ? e.message : e}`);
    }
  };
  return (
    <section id="wd-lab6-connection" className="mb-8">
      <h3 className="text-xl font-semibold mb-2">MongoDB connection</h3>
      <p className="mb-2">
        The server reads <code>DATABASE_CONNECTION_STRING</code> and reports whether Mongoose is connected.
      </p>
      <button id="wd-lab6-read-status" type="button" onClick={read} className="px-3 py-1 rounded bg-blue-600 text-white mb-2">
        Read connection status
      </button>
      <pre id="wd-lab6-status" className="bg-gray-100 rounded p-3 text-sm overflow-x-auto">{status}</pre>
    </section>
  );
}
