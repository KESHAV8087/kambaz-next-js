import EnvironmentVariables from "./EnvironmentVariables";
import Welcome from "./Welcome";
import PathParameters from "./PathParameters";
import QueryParameters from "./QueryParameters";
import WorkingWithObjects from "./WorkingWithObjects";
import WorkingWithArrays from "./WorkingWithArrays";
import RouteHandlers from "./RouteHandlers";

export default function Lab5() {
  return (
    <div id="wd-lab5">
      <h2>Lab 5</h2>
      <EnvironmentVariables />
      <Welcome />
      <PathParameters />
      <QueryParameters />
      <WorkingWithObjects />
      <WorkingWithArrays />
      <RouteHandlers />
    </div>
  );
}
