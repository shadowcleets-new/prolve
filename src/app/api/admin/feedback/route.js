// Legacy API. Moved to /api/mira/feedback
export async function GET() {
  return new Response(JSON.stringify({ error: "Endpoint moved to /api/mira/feedback" }), { status: 301 });
}
