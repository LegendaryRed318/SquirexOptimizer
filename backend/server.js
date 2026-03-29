// SQUIRE X OPTIMIZER OS - Backend API Server
// Simple Express.js server for OAuth callback, Cloud Sync, and Community features

import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { getAllMetrics } from './system/metrics.js';

// ES module compatibility: define __filename and __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
import dotenv from 'dotenv';
dotenv.config();
import os from 'os';

const app = express();
const PORT = process.env.BACKEND_PORT || process.env.PORT || 3001;
let server; // Declare server variable for use in shutdown handling

console.log(`Starting server on port ${PORT}...`);

// Global error handlers to surface unhandled errors
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
});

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

// Data storage (in production, use a real database)
const DATA_DIR = path.join(__dirname, 'data');

// System metrics endpoint
app.get('/api/system/metrics', async (req, res) => {
  console.log('Received request for system metrics');
  try {
    console.log('Fetching metrics...');
    const metrics = await getAllMetrics();
    console.log('Got metrics:', metrics);
    res.json(metrics);
  } catch (error) {
    console.error('Error getting system metrics:', error);
    res.status(500).json({ 
      error: error.message,
      stack: error.stack
    });
  }
});
const PROFILES_FILE = path.join(DATA_DIR, 'profiles.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const POSTS_FILE = path.join(DATA_DIR, 'posts.json');

// Initialize data storage
async function initStorage() {
    try {
        await fs.mkdir(DATA_DIR, { recursive: true });
        
        // Initialize files if they don't exist
        try {
            await fs.access(PROFILES_FILE);
        } catch {
            await fs.writeFile(PROFILES_FILE, JSON.stringify([]));
        }
        
        try {
            await fs.access(USERS_FILE);
        } catch {
            await fs.writeFile(USERS_FILE, JSON.stringify([]));
        }
        
        try {
            await fs.access(POSTS_FILE);
        } catch {
            await fs.writeFile(POSTS_FILE, JSON.stringify([
                {
                    id: '1',
                    author: 'System',
                    avatar: null,
                    content: 'Welcome to SQUIRE X OPTIMIZER OS Community!',
                    likes: 42,
                    comments: 5,
                    timestamp: new Date().toISOString()
                }
            ]));
        }
        
        console.log('✅ Storage initialized');
    } catch (error) {
        console.error('❌ Storage initialization failed:', error);
    }
}

// Helper functions
async function readJSON(file) {
    const data = await fs.readFile(file, 'utf8');
    return JSON.parse(data);
}

async function writeJSON(file, data) {
    await fs.writeFile(file, JSON.stringify(data, null, 2));
}

// ============================================
// AUTHENTICATION ENDPOINTS
// ============================================

// OAuth callback handler
app.get('/auth/callback', (req, res) => {
    const { code, state } = req.query;
    
    // In production, verify state and exchange code for token
    res.send(`
        <html>
            <head><title>Authentication Successful</title></head>
            <body style="font-family: Arial; text-align: center; padding: 50px;">
                <h1>✅ Authentication Successful!</h1>
                <p>You can close this window and return to the app.</p>
                <script>
                    // Send message to parent window
                    if (window.opener) {
                        window.opener.postMessage({ code: '${code}', state: '${state}' }, '*');
                        setTimeout(() => window.close(), 2000);
                    }
                </script>
            </body>
        </html>
    `);
});

// Verify token
app.post('/auth/verify', (req, res) => {
    const { token } = req.body;
    
    // In production, verify JWT token
    if (token) {
        res.json({ valid: true, user_id: 'user_123' });
    } else {
        res.status(401).json({ valid: false });
    }
});

// ============================================
// CLOUD SYNC ENDPOINTS
// ============================================

// Get all profiles for a user
app.get('/profiles', async (req, res) => {
    try {
        const profiles = await readJSON(PROFILES_FILE);
        const authHeader = req.headers.authorization;
        
        // In production, verify token and filter by user_id
        res.json(profiles);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get specific profile
app.get('/profiles/:id', async (req, res) => {
    try {
        const profiles = await readJSON(PROFILES_FILE);
        const profile = profiles.find(p => p.id === req.params.id);
        
        if (profile) {
            res.json(profile);
        } else {
            res.status(404).json({ error: 'Profile not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create new profile
app.post('/profiles', async (req, res) => {
    try {
        const profiles = await readJSON(PROFILES_FILE);
        const newProfile = {
            ...req.body,
            id: req.body.id || `profile_${Date.now()}`,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };
        
        profiles.push(newProfile);
        await writeJSON(PROFILES_FILE, profiles);
        
        res.status(201).json({ id: newProfile.id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update profile
app.put('/profiles/:id', async (req, res) => {
    try {
        const profiles = await readJSON(PROFILES_FILE);
        const index = profiles.findIndex(p => p.id === req.params.id);
        
        if (index !== -1) {
            profiles[index] = {
                ...profiles[index],
                ...req.body,
                updated_at: new Date().toISOString()
            };
            await writeJSON(PROFILES_FILE, profiles);
            res.json({ success: true });
        } else {
            res.status(404).json({ error: 'Profile not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete profile
app.delete('/profiles/:id', async (req, res) => {
    try {
        const profiles = await readJSON(PROFILES_FILE);
        const filtered = profiles.filter(p => p.id !== req.params.id);
        
        await writeJSON(PROFILES_FILE, filtered);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// COMMUNITY ENDPOINTS
// ============================================

// Get community feed
app.get('/community/feed', async (req, res) => {
    try {
        const posts = await readJSON(POSTS_FILE);
        res.json(posts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create post
app.post('/community/posts', async (req, res) => {
    try {
        const posts = await readJSON(POSTS_FILE);
        const newPost = {
            id: `post_${Date.now()}`,
            author: req.body.author || 'Anonymous',
            avatar: req.body.avatar || null,
            content: req.body.content,
            likes: 0,
            comments: 0,
            timestamp: new Date().toISOString()
        };
        
        posts.unshift(newPost);
        await writeJSON(POSTS_FILE, posts);
        
        res.status(201).json(newPost);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Like post
app.post('/community/posts/:id/like', async (req, res) => {
    try {
        const posts = await readJSON(POSTS_FILE);
        const post = posts.find(p => p.id === req.params.id);
        
        if (post) {
            post.likes += 1;
            await writeJSON(POSTS_FILE, posts);
            res.json({ likes: post.likes });
        } else {
            res.status(404).json({ error: 'Post not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get leaderboard
app.get('/community/leaderboard', async (req, res) => {
    try {
        // Mock leaderboard data
        const leaderboard = [
            { rank: 1, username: 'ProGamer123', score: 9850, avatar: null },
            { rank: 2, username: 'SpeedRunner', score: 9720, avatar: null },
            { rank: 3, username: 'OptimizeKing', score: 9650, avatar: null },
            { rank: 4, username: 'TechMaster', score: 9500, avatar: null },
            { rank: 5, username: 'SystemPro', score: 9350, avatar: null }
        ];
        
        res.json(leaderboard);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get trending topics
app.get('/community/trending', async (req, res) => {
    try {
        const trending = [
            { topic: 'Windows 11 Optimization', posts: 234 },
            { topic: 'GPU Overclocking', posts: 189 },
            { topic: 'Network Tweaks', posts: 156 },
            { topic: 'Game Performance', posts: 142 },
            { topic: 'RAM Optimization', posts: 98 }
        ];
        
        res.json(trending);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// HEALTH CHECK
// ============================================

app.get('/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// ============================================
// System Metrics / Info (mocked for dev)
// ============================================

app.get('/api/system/metrics', (req, res) => {
    try {
        // Provide lightweight mocked metrics so frontend can render monitoring UI in dev
        const cpuUsage = Math.random() * 100;
        const metrics = {
            cpu: {
                usage: Number(cpuUsage.toFixed(1)),
                temperature: Number((40 + Math.random() * 40).toFixed(1)),
                cores: os.cpus().length
            },
            memory: {
                used: Math.round((os.totalmem() - os.freemem()) / (1024 * 1024)),
                total: Math.round(os.totalmem() / (1024 * 1024)),
                percentage: Number(((1 - os.freemem() / os.totalmem()) * 100).toFixed(1))
            },
            disk: {
                used: 256 * 1024, // in MB (mock)
                total: 512 * 1024,
                percentage: 50
            },
            network: {
                upload: Number((Math.random() * 50).toFixed(1)),
                download: Number((Math.random() * 200).toFixed(1)),
                ping: Number((10 + Math.random() * 100).toFixed(0))
            },
            gpu: {
                usage: Number((Math.random() * 100).toFixed(1)),
                temperature: Number((35 + Math.random() * 30).toFixed(1)),
                memory: Number((Math.random() * 8).toFixed(2))
            }
        };

        res.json(metrics);
    } catch (err) {
        res.status(500).json({ error: err?.message ?? String(err) });
    }
});

app.get('/api/system/info', (req, res) => {
    try {
        const cpuLoad = Math.random() * 100;
        const info = {
            cpu_usage: Number(cpuLoad.toFixed(1)),
            memory_usage: Math.round((os.totalmem() - os.freemem()) / (1024 * 1024)),
            total_memory: Math.round(os.totalmem() / (1024 * 1024)),
            gpu_info: null,
            os_version: `${os.type()} ${os.release()}`,
            kernel_version: os.version ? os.version() : os.release()
        };

        res.json(info);
    } catch (err) {
        res.status(500).json({ error: err?.message ?? String(err) });
    }
});

// ============================================
// START SERVER
// ============================================

// Keep the process alive
process.stdin.resume();

// Graceful shutdown handler
process.on('SIGTERM', () => {
    console.info('SIGTERM received. Performing graceful shutdown...');
    if (server) {
        server.close(() => {
            console.log('Server closed. Exiting process.');
            process.exit(0);
        });
    }
});

// Error handlers
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    if (err.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use. Please try another port or stop the existing server.`);
        process.exit(1);
    }
});

// Start server with storage initialization
initStorage().then(() => {
    console.log('Starting server initialization...');
    try {
        server = app.listen(PORT, () => {
            console.log('');
            console.log('🚀 SQUIRE X OPTIMIZER OS - Backend API');
            console.log('=====================================');
            console.log(`✅ Server running on http://localhost:${PORT}`);
            console.log('');
            console.log('📋 Available Endpoints:');
            console.log('  - GET  /health');
            console.log('  - GET  /auth/callback');
            console.log('  - POST /auth/verify');
            console.log('  - GET  /profiles');
            console.log('  - POST /profiles');
            console.log('  - GET  /community/feed');
            console.log('  - POST /community/posts');
            console.log('  - GET  /community/leaderboard');
            console.log('  - GET  /community/trending');
            console.log('');
            
            // Keep the event loop active
            setInterval(() => {
                console.log('Server heartbeat - ' + new Date().toISOString());
            }, 30000);
        });

        // Handle server errors
        server.on('error', (err) => {
            console.error('Server error:', err);
        });

        // Handle server close
        server.on('close', () => {
            console.log('Server closed');
        });

    } catch (err) {
        console.error('Failed to start server:', err);
        process.exit(1);
    }
}).catch(err => {
    console.error('Storage initialization failed:', err);
    process.exit(1);
});
