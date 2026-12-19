const clients = new Set();

export function subscribePublicEvents(req, res) {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);

  const client = { res };
  clients.add(client);

  const heartbeat = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      clearInterval(heartbeat);
      clients.delete(client);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    clients.delete(client);
  });
}

export function broadcastCatalogUpdate(scope = 'all') {
  const payload = JSON.stringify({ scope, timestamp: Date.now() });
  for (const client of clients) {
    try {
      client.res.write(`event: catalog-update\ndata: ${payload}\n\n`);
    } catch {
      clients.delete(client);
    }
  }
}
