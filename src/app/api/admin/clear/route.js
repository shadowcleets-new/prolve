// Legacy API. Moved to /api/mira/clear
export async function POST() {
  return new Response(JSON.stringify({ error: "Endpoint moved to /api/mira/clear" }), { status: 301 });
}
