import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import os from 'os';

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:1420', 'http://localhost:3000', 'tauri://localhost'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
app.use(bodyParser.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// System metrics endpoint
app.get('/api/system/metrics', (req, res) => {
  try {
    console.log('Getting system metrics...');
    const cpuInfo = os.cpus();
    const totalMemory = os.totalmem();
    const freeMemory = os.freemem();
    const usedMemory = totalMemory - freeMemory;
    const memoryPercentage = (usedMemory / totalMemory) * 100;

    // Calculate CPU usage
    const totalIdle = cpuInfo.reduce((acc, cpu) => acc + cpu.times.idle, 0);
    const totalTick = cpuInfo.reduce((acc, cpu) => 
      acc + Object.values(cpu.times).reduce((a, b) => a + b), 0);
    const cpuUsage = 100 - (totalIdle / totalTick * 100);

    const metrics = {
      cpu: {
        usage: Number(cpuUsage.toFixed(1)),
        temperature: 45,
        cores: cpuInfo.length
      },
      memory: {
        used: Math.round(usedMemory / (1024 * 1024)),
        total: Math.round(totalMemory / (1024 * 1024)),
        percentage: Number(memoryPercentage.toFixed(1))
      },
      disk: {
        used: 256 * 1024,
        total: 512 * 1024,
        percentage: 50
      },
      network: {
        upload: Number((Math.random() * 50).toFixed(1)),
        download: Number((Math.random() * 200).toFixed(1)),
        ping: Number((20 + Math.random() * 40).toFixed(0))
      },
      gpu: {
        usage: Number((Math.random() * 100).toFixed(1)),
        temperature: Number((45 + Math.random() * 30).toFixed(1)),
        memory: 4
      }
    };

    console.log('Sending metrics:', metrics);
    res.json(metrics);
  } catch (error) {
    console.error('Error getting system metrics:', error);
    res.status(500).json({ error: error.message });
  }
});

// Error handlers
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: err.message });
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled rejection:', err);
});

// Start server
const PORT = 3002;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});