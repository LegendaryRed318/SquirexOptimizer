#!/usr/bin/env node

/**
 * Kill Process Using Specific Port
 * Usage: node scripts/kill-port.js <port>
 */

import { execSync } from 'child_process'

const port = process.argv[2]

if (!port) {
  console.error('❌ Usage: node scripts/kill-port.js <port>')
  process.exit(1)
}

console.log(`🔍 Finding process using port ${port}...`)

try {
  // Find the process ID using the port
  const output = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' })

  if (!output.includes(`:${port}`)) {
    console.log(`✅ Port ${port} is not in use`)
    process.exit(0)
  }

  // Extract process IDs from netstat output
  const lines = output.split('\n').filter(line => line.includes(`:${port}`))
  const processIds = []

  for (const line of lines) {
    const parts = line.trim().split(/\s+/)
    if (parts.length >= 5) {
      const pid = parts[parts.length - 1]
      if (pid && /^\d+$/.test(pid) && !processIds.includes(pid)) {
        processIds.push(pid)
      }
    }
  }

  if (processIds.length === 0) {
    console.log(`✅ No process found using port ${port}`)
    process.exit(0)
  }

  console.log(`🔪 Found ${processIds.length} process(es) using port ${port}:`)
  processIds.forEach(pid => console.log(`  - Process ID: ${pid}`))

  // Kill the processes
  for (const pid of processIds) {
    try {
      console.log(`🔪 Killing process ${pid}...`)
      execSync(`taskkill /PID ${pid} /F`, { stdio: 'inherit' })
      console.log(`✅ Killed process ${pid}`)
    } catch (error) {
      console.error(`❌ Failed to kill process ${pid}:`, error.message)
    }
  }

  console.log(`🎉 Successfully freed port ${port}`)

} catch (error) {
  console.error('❌ Error:', error.message)
  process.exit(1)
}
