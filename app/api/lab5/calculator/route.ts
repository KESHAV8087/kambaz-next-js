export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const a = Number(searchParams.get("a"));
  const b = Number(searchParams.get("b"));
  const operation = searchParams.get("operation") ?? "add";
  let result: number;
  switch (operation) {
    case "add":
      result = a + b;
      break;
    case "subtract":
      result = a - b;
      break;
    case "multiply":
      result = a * b;
      break;
    case "divide":
      result = a / b;
      break;
    default:
      return Response.json({ error: `Unknown operation: ${operation}` }, { status: 400 });
  }
  return Response.json({ a, b, operation, result });
}
