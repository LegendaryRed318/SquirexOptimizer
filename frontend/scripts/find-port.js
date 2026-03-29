#!/usr/bin/env node

/**
 * Port Management Script for SQUIRE X OPTIMIZER OS
 * Finds an available port and saves it for the dev server
 */

import { execSync } from 'child_process'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const rootDir = path.resolve(__dirname, '..')

// Port range to search
const START_PORT = 1420
const MAX_PORT = START_PORT + 50

function isPortInUse(port) {
  try {
    // Use netstat to check if port is in use on Windows
    const output = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' })
    return output.includes(`:${port}`)
  } catch (error) {
    // If netstat fails, assume port is available
    return false
  }
}

function findAvailablePort() {
  console.log(`🔍 Checking ports from ${START_PORT} to ${MAX_PORT}...`)

  for (let port = START_PORT; port <= MAX_PORT; port++) {
    if (!isPortInUse(port)) {
      console.log(`✅ Found available port: ${port}`)
      return port
    }
  }

  throw new Error(`❌ No available ports found in range ${START_PORT}-${MAX_PORT}`)
}

function savePort(port) {
  const portFile = path.join(rootDir, '.port.tmp')
  fs.writeFileSync(portFile, port.toString())
  console.log(`💾 Saved port ${port} to .port.tmp`)
}

try {
  const availablePort = findAvailablePort()
  savePort(availablePort)
  console.log(`🚀 Ready to start dev server on port ${availablePort}`)
} catch (error) {
  console.error('❌ Port detection failed:', error.message)
  process.exit(1)
}
