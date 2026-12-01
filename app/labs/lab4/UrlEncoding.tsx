import Link from "next/link";
export default function UrlEncoding() {
  return (
    <div id="wd-url-encoding">
      <h3>URL Encoding</h3>
      <h4>Query Parameters</h4>
      <Link id="wd-query-params-link" href="/labs/lab4/url-encoding/query-params?a=34&b=23">
        Add 34 + 23 with query parameters
      </Link>
      <h4>Path Parameters</h4>
      <Link id="wd-path-params-link" href="/labs/lab4/url-encoding/path-params/34/23">
        Add 34 + 23 with path parameters
      </Link>
      <hr />
    </div>
  );
}
