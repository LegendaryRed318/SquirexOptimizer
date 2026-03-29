import { BIOSSetting, BIOSRecommendation, SystemHardware, HardwareTier, SafetyLevel, SystemHealthCheck } from '../types/bios';

export class AdvancedBIOSAnalyzer {
  private hardware: SystemHardware;
  private currentSettings: Map<string, BIOSSetting>;
  private healthCheck: SystemHealthCheck;

  constructor(hardware: SystemHardware, currentSettings: BIOSSetting[], healthCheck: SystemHealthCheck) {
    this.hardware = hardware;
    this.currentSettings = new Map(currentSettings.map(s => [s.id, s]));
    this.healthCheck = healthCheck;
  }

  analyzeSystemComprehensively(): BIOSRecommendation[] {
    const recommendations: BIOSRecommendation[] = [];
    
    recommendations.push(...this.analyzeMemorySettings());
    recommendations.push(...this.analyzeCPUSettings());
    recommendations.push(...this.analyzeGPUSettings());
    recommendations.push(...this.analyzePowerSettings());
    recommendations.push(...this.analyzeBootSettings());
    
    return this.applySafetyFilters(recommendations);
  }

  private analyzeMemorySettings(): BIOSRecommendation[] {
    const recommendations: BIOSRecommendation[] = [];
    
    const currentXMP = this.currentSettings.get('xmp-expo');
    if (currentXMP?.currentValue === 'Disabled' && this.isMemoryXMPCapable()) {
      recommendations.push({
        id: 'rec-xmp-' + Date.now(),
        settingId: 'xmp-expo',
        reason: `Your ${this.hardware.memory.type} memory is running at ${this.hardware.memory.speed}MHz instead of its rated speed. Enabling XMP/EXPO can provide significant performance gains.`,
        confidence: this.calculateXMPSafety(),
        expectedFPSBoost: this.calculateMemoryBoost(),
        priority: 'critical',
        hardwareCompatibility: [this.hardware.memory.type],
        safetyLevel: this.getMemorySafetyLevel()
      });
    }

    if (this.isHighEndMemory() && this.healthCheck.temperature < 70) {
      recommendations.push({
        id: 'rec-memory-timings-' + Date.now(),
        settingId: 'memory-timing-control',
        reason: 'Your high-speed memory can benefit from optimized timings for lower latency.',
        confidence: 0.75,
        expectedFPSBoost: 8,
        priority: 'medium',
        hardwareCompatibility: ['ddr4', 'ddr5'],
        safetyLevel: SafetyLevel.LOW
      });
    }

    return recommendations;
  }

  private analyzeCPUSettings(): BIOSRecommendation[] {
    const recommendations: BIOSRecommendation[] = [];
    const cpuTemp = this.healthCheck.temperature;

    if (this.isHighEndCPU() && cpuTemp < 80) {
      const currentBoost = this.currentSettings.get('core-performance-boost') || 
                          this.currentSettings.get('enhanced-turbo');
      
      if (currentBoost?.currentValue === 'Disabled') {
        recommendations.push({
          id: 'rec-cpu-boost-' + Date.now(),
          settingId: this.hardware.cpu.vendor === 'amd' ? 'core-performance-boost' : 'enhanced-turbo',
          reason: `Your ${this.hardware.cpu.model} has boost capabilities disabled. Enabling can significantly improve gaming performance.`,
          confidence: cpuTemp < 75 ? 0.9 : 0.6,
          expectedFPSBoost: this.calculateCPUBoost(),
          priority: 'high',
          hardwareCompatibility: [this.hardware.cpu.vendor],
          safetyLevel: cpuTemp < 70 ? SafetyLevel.HIGH : SafetyLevel.MODERATE
        });
      }
    }

    if (this.isOverclockableCPU() && this.hasAdequateCooling()) {
      recommendations.push({
        id: 'rec-pbo-mce-' + Date.now(),
        settingId: this.hardware.cpu.vendor === 'amd' ? 'pbo' : 'mce',
        reason: 'Your CPU and cooling solution can handle advanced boost technologies for better sustained performance.',
        confidence: 0.8,
        expectedFPSBoost: 12,
        priority: 'medium',
        hardwareCompatibility: [this.hardware.cpu.vendor],
        safetyLevel: SafetyLevel.LOW
      });
    }

    return recommendations;
  }

  private analyzeGPUSettings(): BIOSRecommendation[] {
    const recommendations: BIOSRecommendation[] = [];

    if (this.isResizeBarCompatible() && this.isResizeBarSupported()) {
      const currentBAR = this.currentSettings.get('re-size-bar');
      if (currentBAR?.currentValue === 'Disabled') {
        recommendations.push({
          id: 'rec-resize-bar-' + Date.now(),
          settingId: 're-size-bar',
          reason: `Your ${this.hardware.gpu.model} supports Re-Size BAR technology. Enabling can provide up to 12% performance improvement in supported games.`,
          confidence: 0.85,
          expectedFPSBoost: 12,
          priority: 'high',
          hardwareCompatibility: ['rtx-3000', 'rtx-4000', 'rx-6000', 'rx-7000'],
          safetyLevel: SafetyLevel.HIGH
        });
      }
    }

    return recommendations;
  }

  private analyzePowerSettings(): BIOSRecommendation[] {
    const recommendations: BIOSRecommendation[] = [];

    if (this.hasOverclockingPotential() && this.healthCheck.voltageStability > 0.8) {
      recommendations.push({
        id: 'rec-llc-' + Date.now(),
        settingId: 'load-line-calibration',
        reason: 'Optimizing Load Line Calibration can improve voltage stability under load for better overclocking headroom.',
        confidence: 0.7,
        expectedFPSBoost: 5,
        priority: 'medium',
        hardwareCompatibility: ['intel', 'amd'],
        safetyLevel: SafetyLevel.LOW
      });
    }

    return recommendations;
  }

  private analyzeBootSettings(): BIOSRecommendation[] {
    return [{
      id: 'rec-fast-boot-' + Date.now(),
      settingId: 'fast-boot',
      reason: 'Enable fast boot for quicker system startup without sacrificing performance.',
      confidence: 0.95,
      expectedFPSBoost: 0,
      priority: 'low',
      hardwareCompatibility: ['intel', 'amd'],
      safetyLevel: SafetyLevel.HIGH
    }];
  }

  private calculateXMPSafety(): number {
    const baseConfidence = 0.9;
    const tempFactor = this.healthCheck.temperature < 60 ? 1.0 : 0.7;
    const voltageFactor = this.healthCheck.voltageStability > 0.85 ? 1.0 : 0.8;
    return baseConfidence * tempFactor * voltageFactor;
  }

  private getMemorySafetyLevel(): SafetyLevel {
    if (this.hardware.memory.type === 'ddr5' && this.hardware.memory.speed > 6000) {
      return SafetyLevel.LOW;
    }
    return this.healthCheck.temperature < 70 ? SafetyLevel.HIGH : SafetyLevel.MODERATE;
  }

  private isMemoryXMPCapable(): boolean {
    const ratedSpeeds: Record<string, number> = {
      'ddr4': 3200,
      'ddr5': 4800
    };
    return this.hardware.memory.speed < (ratedSpeeds[this.hardware.memory.type] || 3200);
  }

  private isHighEndMemory(): boolean {
    return (this.hardware.memory.type === 'ddr5' && this.hardware.memory.speed >= 6000) ||
           (this.hardware.memory.type === 'ddr4' && this.hardware.memory.speed >= 3600);
  }

  private isHighEndCPU(): boolean {
    const highEndPatterns = ['i7', 'i9', 'ryzen-7', 'ryzen-9'];
    return highEndPatterns.some(pattern => 
      this.hardware.cpu.model.toLowerCase().includes(pattern)
    );
  }

  private isOverclockableCPU(): boolean {
    const ocPatterns = ['k-series', 'k series', 'x-series', 'x series', 'ryzen-7', 'ryzen-9'];
    return ocPatterns.some(pattern => 
      this.hardware.cpu.model.toLowerCase().includes(pattern)
    ) && this.hasAdequateCooling();
  }

  private hasAdequateCooling(): boolean {
    return this.healthCheck.temperature < 75;
  }

  private isResizeBarCompatible(): boolean {
    const compatibleGPUs = ['rtx-3000', 'rtx-4000', 'rx-6000', 'rx-7000'];
    return compatibleGPUs.some(gpu => 
      this.hardware.gpu.model.toLowerCase().includes(gpu)
    );
  }

  private isResizeBarSupported(): boolean {
    const supportedChipsets = ['b550', 'x570', 'z590', 'z690', 'z790', 'x670'];
    return supportedChipsets.some(chipset => 
      this.hardware.motherboard.chipset.toLowerCase().includes(chipset)
    );
  }

  private hasOverclockingPotential(): boolean {
    return this.isOverclockableCPU() && 
           this.healthCheck.powerDelivery > 0.8 &&
           this.healthCheck.temperature < 70;
  }

  private calculateMemoryBoost(): number {
    const baseBoost = 15;
    const speedMultiplier = this.hardware.memory.type === 'ddr5' ? 1.2 : 1.0;
    const capacityMultiplier = this.hardware.memory.capacity >= 32 ? 1.1 : 1.0;
    return Math.round(baseBoost * speedMultiplier * capacityMultiplier);
  }

  private calculateCPUBoost(): number {
    const baseBoost = 15;
    const coreMultiplier = this.hardware.cpu.cores >= 8 ? 1.2 : 1.0;
    const tempMultiplier = this.healthCheck.temperature < 70 ? 1.1 : 0.9;
    return Math.round(baseBoost * coreMultiplier * tempMultiplier);
  }

  private applySafetyFilters(recommendations: BIOSRecommendation[]): BIOSRecommendation[] {
    return recommendations.filter(rec => {
        if (this.healthCheck.overallHealth < 0.7 && rec.safetyLevel !== SafetyLevel.HIGH) {
        return false;
      }
      
      if (this.healthCheck.temperature > 80) {
        return false;
      }
      
      if (this.healthCheck.voltageStability < 0.8 && rec.priority === 'critical') {
        return false;
      }
      
      return true;
    });
  }

  getOptimalSafetyLevel(): SafetyLevel {
    if (this.healthCheck.overallHealth >= 0.9 && this.healthCheck.temperature < 65) {
      return SafetyLevel.LOW;
    } else if (this.healthCheck.overallHealth >= 0.8 && this.healthCheck.temperature < 75) {
      return SafetyLevel.MODERATE;
    } else {
      return SafetyLevel.HIGH;
    }
  }
}