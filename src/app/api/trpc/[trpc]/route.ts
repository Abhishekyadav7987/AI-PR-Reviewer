const handler = async (req: Request) => {
  const url = new URL(req.url);
  // Forward to nestjs on port 4000
  const path = url.pathname.replace('/api/trpc', '/trpc');
  const proxyUrl = `http://localhost:4000${path}${url.search}`;

  try {
    const proxyRes = await fetch(proxyUrl, {
      method: req.method,
      headers: req.headers,
      body: (req.method !== 'GET' && req.method !== 'HEAD') ? await req.text() : undefined,
    });
    
    if (!proxyRes.ok) {
        console.error(`TRPC Proxy Error [${req.method} ${path}]:`, proxyRes.status, proxyRes.statusText);
        const text = await proxyRes.text();
        console.error("Response:", text);
        return new Response(text, { status: proxyRes.status, headers: proxyRes.headers });
    }

    return new Response(proxyRes.body, {
      status: proxyRes.status,
      headers: proxyRes.headers,
    });
  } catch (error) {
    console.error("Failed to proxy tRPC to NestJS backend", error);
    return new Response(JSON.stringify({ error: { message: "Backend offline" } }), {
      status: 502,
      headers: { "Content-Type": "application/json" }
    });
  }
};

export { handler as GET, handler as POST };
