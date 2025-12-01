import express from 'express';
const app = express();

// all route has prefix /api/node/

app.get('/', (req, res) => {
  const data = {
    success: true,
    message: 'Hello from Express!',
    data: null,
  };

  res.json(data);
});

app.get('/health', (req, res) => {
  const data = {
    success: true,
    message: 'node is OK',
    data: null,
  };

  res.json(data);
});

export default app;