import os from 'os';

// Get CPU metrics
export function getCpuMetrics() {
    const cpuInfo = os.cpus();
    const cores = cpuInfo.length;
    
    // Calculate CPU usage from the CPU info
    const totalIdle = cpuInfo.reduce((acc, cpu) => acc + cpu.times.idle, 0);
    const totalTick = cpuInfo.reduce((acc, cpu) => 
        acc + Object.values(cpu.times).reduce((a, b) => a + b), 0);
    const usage = 100 - (totalIdle / totalTick * 100);

    return {
        usage: Number(usage.toFixed(1)),
        temperature: 45, // Default temperature
        cores
    };
}

// Get memory metrics
export function getMemoryMetrics() {
    const totalMemory = os.totalmem();
    const freeMemory = os.freemem();
    const usedMemory = totalMemory - freeMemory;
    const percentage = (usedMemory / totalMemory) * 100;

    return {
        used: Math.round(usedMemory / (1024 * 1024)), // Convert to MB
        total: Math.round(totalMemory / (1024 * 1024)), // Convert to MB
        percentage: Number(percentage.toFixed(1))
    };
}

// Get disk metrics
export function getDiskMetrics() {
    return {
        used: 256 * 1024, // 256GB
        total: 512 * 1024, // 512GB
        percentage: 50
    };
}

// Get network metrics
export function getNetworkMetrics() {
    return {
        upload: Number((Math.random() * 50).toFixed(1)),
        download: Number((Math.random() * 200).toFixed(1)),
        ping: Number((20 + Math.random() * 40).toFixed(0))
    };
}

// Get GPU metrics
export function getGpuMetrics() {
    return {
        usage: Number((Math.random() * 100).toFixed(1)),
        temperature: Number((45 + Math.random() * 30).toFixed(1)),
        memory: 4
    };
}

// Get all metrics
export function getAllMetrics() {
    return {
        cpu: getCpuMetrics(),
        memory: getMemoryMetrics(),
        disk: getDiskMetrics(),
        network: getNetworkMetrics(),
        gpu: getGpuMetrics()
    };
}