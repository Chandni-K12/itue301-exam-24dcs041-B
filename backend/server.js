const { existsSync } = require('node:fs');
const { join } = require('node:path');
const express = require('express');

const envPath = join(__dirname, '.env');
if (existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

const app = express();
const port = Number(process.env.PORT ?? 5000);

app.get('/api/v1/health', (_request, response) => {
  response.json({ success: true, message: 'MediSlot API is running' });
});

app.listen(port, () => {
  console.log(`MediSlot API listening on port ${port}`);
});
