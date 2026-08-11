require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const mountRoutes = require('./src/routes');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

mountRoutes(app);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'reefwatch-ai', timestamp: new Date().toISOString() });
});

app.use((err, _req, res, _next) => {
  console.error('[Error]', err.message);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`ReefWatch AI API running on port ${PORT}`);
});
