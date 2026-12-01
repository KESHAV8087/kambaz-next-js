export default function RouteHandlers() {
  return (
    <div id="wd-route-handlers">
      <h3>Next.js Route Handlers</h3>
      <h4>Hello Route Handler</h4>
      <a id="wd-api-hello" href="/api/lab5/hello">GET /api/lab5/hello</a>
      <h4>Calculator Route Handler</h4>
      <a id="wd-api-calculator" href="/api/lab5/calculator?a=34&b=23&operation=add">
        GET /api/lab5/calculator?a=34&amp;b=23&amp;operation=add
      </a>
      <hr />
    </div>
  );
}
