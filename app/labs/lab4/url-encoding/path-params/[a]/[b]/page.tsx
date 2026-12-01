export default async function PathParams({
  params,
}: {
  params: Promise<{ a: string; b: string }>;
}) {
  const { a, b } = await params;
  return (
    <div id="wd-path-params">
      <h2>Path Parameters</h2>
      <p>
        {a} + {b} = {Number(a) + Number(b)}
      </p>
    </div>
  );
}
