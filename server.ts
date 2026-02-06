import { WebSocketServer, WebSocket } from 'ws';
import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

const port = 3001;
const wsPort = 3002;

app.prepare().then(() => {
  const server = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  // Start Next.js Server
  server.listen(port, () => {
    console.log(`> Next.js App ready on http://localhost:${port}`);
  });

  // Start Separate WebSocket Server
  // This avoids any conflict with Next.js HMR (Hot Module Replacement)
  const wss = new WebSocketServer({ port: wsPort });

  wss.on('connection', (ws: WebSocket) => {
    console.log('New client connected to WS');

    ws.on('message', (message) => {
      // Broadcast to all clients
      wss.clients.forEach((client) => {
        if (client !== ws && client.readyState === WebSocket.OPEN) {
          client.send(message.toString());
        }
      });
    });

    ws.on('close', () => {
      console.log('Client disconnected from WS');
    });
  });
  
  console.log(`> WebSocket Server ready on ws://localhost:${wsPort}`);
});
