import { HTTP_SERVER } from "./server";

export default function Welcome() {
  return (
    <div id="wd-welcome">
      <h3>Milestone 1: Welcome to Lab 5</h3>
      <a id="wd-lab5-welcome" href={`${HTTP_SERVER}/lab5/welcome`}>Welcome</a>
      <hr />
    </div>
  );
}
