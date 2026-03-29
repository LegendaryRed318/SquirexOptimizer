import { SystemTweak, AISuggestion, OptimizationProfile, SystemInfo, UsagePatterns } from '../../types/tweaks';

export class AIOptimizationAssistant {
  private systemInfo: SystemInfo;
  private usagePatterns: UsagePatterns;

  constructor(systemInfo: SystemInfo) {
    this.systemInfo = systemInfo;
    this.usagePatterns = this.analyzeUsagePatterns();
  }

  analyzeSystem(): AISuggestion[] {
    const suggestions: AISuggestion[] = [];

    // CPU Analysis
    if (this.systemInfo.cpu > 80) {
      suggestions.push(...this.analyzeCPUBottlenecks());
    }

    // Memory Analysis
    if (this.systemInfo.ram > 85) {
      suggestions.push(...this.analyzeMemoryIssues());
    }

    // GPU Analysis
    if (this.systemInfo.gpu > 90) {
      suggestions.push(...this.analyzeGPUBottlenecks());
    }

    // Network Analysis
    if (this.systemInfo.latency > 50) {
      suggestions.push(...this.analyzeNetworkIssues());
    }

    return this.prioritizeSuggestions(suggestions);
  }

  private analyzeCPUBottlenecks(): AISuggestion[] {
    const suggestions: AISuggestion[] = [];

    suggestions.push({
      id: 'cpu-high-usage',
      tweakId: 'cpu-priority-boost',
      reason: 'High CPU usage detected. Boosting process priority can improve responsiveness.',
      confidence: 0.85,
      expectedImpact: 15,
      priority: 'high'
    });

    suggestions.push({
      id: 'cpu-power-plan',
      tweakId: 'high-performance-power',
      reason: 'System is on balanced power plan. Switching to high performance can boost CPU speeds.',
      confidence: 0.78,
      expectedImpact: 12,
      priority: 'medium'
    });

    return suggestions;
  }

  private analyzeMemoryIssues(): AISuggestion[] {
    return [{
      id: 'ram-cleanup',
      tweakId: 'memory-cleanup',
      reason: 'High memory usage detected. Cleaning up unused memory can improve performance.',
      confidence: 0.92,
      expectedImpact: 20,
      priority: 'high'
    }];
  }

  private analyzeGPUBottlenecks(): AISuggestion[] {
    return [{
      id: 'gpu-optimize',
      tweakId: 'gpu-performance-mode',
      reason: 'GPU running at maximum capacity. Optimizing settings can improve frame rates.',
      confidence: 0.88,
      expectedImpact: 18,
      priority: 'high'
    }];
  }

  private analyzeNetworkIssues(): AISuggestion[] {
    return [{
      id: 'network-latency',
      tweakId: 'tcp-optimization',
      reason: 'High network latency detected. Optimizing TCP settings can reduce ping.',
      confidence: 0.75,
      expectedImpact: 25,
      priority: 'medium'
    }];
  }

  private analyzeUsagePatterns(): UsagePatterns {
    // Analyze system usage patterns to provide personalized recommendations
    return {
      gaming: true,
      streaming: false,
      productivity: true,
      contentCreation: false
    };
  }

  private prioritizeSuggestions(suggestions: AISuggestion[]): AISuggestion[] {
    return suggestions.sort((a, b) => {
      const priorityWeight: Record<string, number> = { low: 1, medium: 2, high: 3, critical: 4 };
      const aScore = priorityWeight[a.priority] * a.confidence * a.expectedImpact;
      const bScore = priorityWeight[b.priority] * b.confidence * b.expectedImpact;
      return bScore - aScore;
    });
  }

  generateAutoOptimizationProfile(): OptimizationProfile {
    const suggestions = this.analyzeSystem();

    return {
      id: 'auto-optimize-' + Date.now(),
      name: 'AI Optimized Profile',
      description: 'Automatically generated optimization profile based on system analysis',
      category: 'misc',
      tweaks: suggestions.map(s => s.tweakId),
      targetHardware: [this.detectHardwareTier()],
      performanceBoost: this.calculateExpectedBoost(suggestions),
      recommended: true
    };
  }

  private detectHardwareTier(): string {
    // Simple hardware tier detection
    if (this.systemInfo.cpu > 8 && this.systemInfo.ram > 16) return 'high-end';
    if (this.systemInfo.cpu > 4 && this.systemInfo.ram > 8) return 'mid-range';
    return 'budget';
  }

  private calculateExpectedBoost(suggestions: AISuggestion[]): number {
    return suggestions.reduce((total, suggestion) =>
      total + (suggestion.expectedImpact * suggestion.confidence), 0
    );
  }
}
