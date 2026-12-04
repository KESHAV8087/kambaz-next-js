import Connection from "./Connection";
import Todos from "./Todos";
import Users from "./Users";
import { HTTP_SERVER } from "../lab5/server";

export default function Lab6() {
  return (
    <div id="wd-lab6" className="p-4">
      <h2 className="text-2xl font-bold mb-1">Lab 6: MongoDB</h2>
      <p className="mb-6">
        Server:{" "}
        <a id="wd-lab6-server-url" href={HTTP_SERVER} target="_blank" rel="noreferrer" className="text-blue-700 underline">
          {HTTP_SERVER}
        </a>
      </p>
      <Connection />
      <Todos />
      <Users />
    </div>
  );
}
