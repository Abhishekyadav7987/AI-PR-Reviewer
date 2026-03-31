export async function POST(request: Request) {
  const proxyUrl = "http://localhost:4000/api/webhooks/github";

  try {
    const proxyRes = await fetch(proxyUrl, {
      method: "POST",
      headers: request.headers,
      body: await request.text(),
    });

    return new Response(proxyRes.body, {
      status: proxyRes.status,
      headers: proxyRes.headers,
    });
  } catch (error) {
    console.error("Failed to proxy GitHub webhook to NestJS backend", error);
    return new Response(JSON.stringify({ error: "Backend offline" }), {
      status: 502,
      headers: { "Content-Type": "application/json" }
    });
  }
}
