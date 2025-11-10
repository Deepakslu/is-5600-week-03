const express = require('express');
const path = require('path');
const { EventEmitter } = require('events');

const app = express();
const port = process.env.PORT || 3000;
const chatEmitter = new EventEmitter();

// Serve static files from /public
app.use(express.static(path.join(__dirname, 'public')));

// Serve chat HTML page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'chat.html'));
});

// Handle incoming chat messages
app.get('/chat', (req, res) => {
  const { message } = req.query;
  if (message && message.trim() !== '') {
    chatEmitter.emit('message', message);
    console.log("Message received:", message);
  }
  res.end();
});

// Set up Server-Sent Events endpoint
app.get('/sse', (req, res) => {
  console.log("Client connected to SSE");

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive'
  });

  res.write(`data: Welcome to the chat!\n\n`);

  const onMessage = message => {
    res.write(`data: ${message}\n\n`);
  };

  chatEmitter.on('message', onMessage);

  req.on('close', () => {
    chatEmitter.off('message', onMessage);
  });
});

// Start the server
app.listen(port, () => {
  console.log(`✅ Server running at http://localhost:${port}`);
});