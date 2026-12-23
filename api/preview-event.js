const events = new Set(["view", "play", "complete", "offer", "email", "checkout"]);

export function POST(request) {
  const url = new URL(request.url);
  const event = url.searchParams.get("event");
  if (!events.has(event) || request.headers.get("origin") !== url.origin) {
    return new Response(null, { status: 400 });
  }
  console.info("restaurant-preview", event);
  return new Response(null, { status: 204 });
}
