import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Monitor,
  RefreshCw,
  Settings,
  Gamepad2,
  AlertTriangle,
  CheckCircle,
  Clock,
  Thermometer,
  Activity,
  TrendingUp,
  Zap,
  Cpu,
  Fan,
  Power,
  HardDrive
} from 'lucide-react';
import { invoke } from '@tauri-apps/api/core'; // ✅ Fixed: Tauri v2 import path
import '../styles/GraphicsTuner.css';

// Helper function to format memory from bytes to GB
const formatMemory = (bytes: number): string => {
    if (bytes === 0) return 'N/A';
    return (bytes / 1024 / 1024 / 1024).toFixed(1) + ' GB';
};

// Helper function to show notifications
const showNotification = (title: string, message: string, isError = false): void => {
    if (isError) {
        console.error(title, message);
        alert(`❌ ${title}: ${message}`);
    } else {
        alert(`✅ ${title}: ${message}`);
    }
};

// Original GPU interface (for backward compatibility)
interface GPUInfo {
    name: string;
    vendor: string;
    driverVersion: string;
    memoryTotal: number;
    memoryUsed: number;
    coreClock: number;
    memoryClock: number;
    temperature: number;
    utilization: number;
    performanceLevel: string;
}

// Real GPU interface (from hardware detection)
interface RealGPUInfo {
    name: string;
    vendor: string;
    driverVersion: string;
    memoryTotal: number;
    memoryUsed: number;
    coreClock: number;
    memoryClock: number;
    temperature: number;
    utilization: number;
    powerUsage: number;
    fanSpeed: number;
    isOverclocked: boolean;
    performanceLevel: string;
}

// GPU control result interface
interface GPUControlResult {
    success: boolean;
    message: string;
    previousValue: string;
    newValue: string;
}

// Detected game interface
interface DetectedGame {
    name: string;
    path: string;
    platform: string;
    executable: string;
    needsOptimization: boolean;
}

// Game optimization result interface
interface GameOptimizationResult {
    gameName: string;
    optimizedSettings: string[];
    expectedImprovement: string;
    message: string;
}

interface GraphicsTweak {
    id: string;
    name: string;
    description: string;
    category: string;
    impact: string;
    risk: string;
    recommendedFor: string[];
    command: string;
    defaultValue: boolean;
}

interface GameOptimizationProfile {
    gameName: string;
    gpuProfile: string;
    tweaks: string[];
    expectedImprovement: string;
}

function GraphicsTunerTab() {
    const [gpuInfo, setGpuInfo] = useState<GPUInfo | null>(null);
    const [tweaks, setTweaks] = useState<GraphicsTweak[]>([]);
    const [selectedTweaks, setSelectedTweaks] = useState<{[key: string]: boolean}>({});
    const [isLoading, setIsLoading] = useState(false);
    const [gameOptimization, setGameOptimization] = useState<GameOptimizationProfile | null>(null);
    const [customGame, setCustomGame] = useState('');
    const [error, setError] = useState<string | null>(null);

    const [realGpuInfo, setRealGpuInfo] = useState<RealGPUInfo | null>(null);
    const [detectedGames, setDetectedGames] = useState<DetectedGame[]>([]);
    const [activeTab, setActiveTab] = useState<'mock' | 'real'>('real');
    const [gpuControls, setGpuControls] = useState({
        powerLimit: '',
        fanCurve: 'balanced',
        overclock: 'none',
        memoryClock: ''
    });

    const popularGames = [
        "Fortnite", "Valorant", "Cyberpunk 2077", "Call of Duty: Warzone",
        "Apex Legends", "Minecraft", "Red Dead Redemption 2", "The Witcher 3",
        "Elden Ring", "Grand Theft Auto V"
    ];

    const detectRealGPU = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const realGpu = await invoke<RealGPUInfo>('detect_real_gpu');
            setRealGpuInfo(realGpu);
            showNotification('Real GPU Detected', `Found ${realGpu.vendor} ${realGpu.name}`);
        } catch (err) {
            setError(String(err));
            showNotification('Real GPU Detection Failed', String(err), true);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const loadDetectedGames = useCallback(async () => {
        try {
            const games = await invoke<DetectedGame[]>('detect_installed_games');
            setDetectedGames(games);
        } catch (err) {
            console.error('Failed to detect games:', err);
        }
    }, []);

    const applyRealGpuTweak = async (tweakType: string, value: string) => {
        if (!realGpuInfo) {
            showNotification('Error', 'Real GPU information is not available.', true);
            return;
        }
        setIsLoading(true);
        try {
            const result = await invoke<GPUControlResult>('apply_real_gpu_tweak', {
                tweakType,
                value,
                gpuInfo: realGpuInfo
            });
            if (result.success) {
                showNotification('GPU Tweak Applied', result.message);
                detectRealGPU();
            } else {
                showNotification('Tweak Failed', result.message, true);
            }
        } catch (err) {
            showNotification('Failed to Apply Tweak', String(err), true);
        } finally {
            setIsLoading(false);
        }
    };

    const optimizeGame = async (game: DetectedGame) => {
        setIsLoading(true);
        try {
            const result = await invoke<GameOptimizationResult>('optimize_detected_game', { game });
            showNotification('Game Optimized', `${result.message}\nExpected: ${result.expectedImprovement}`);
            setDetectedGames(prev =>
                prev.map(g => g.path === game.path ? { ...g, needsOptimization: false } : g)
            );
        } catch (err) {
            showNotification('Game Optimization Failed', String(err), true);
        } finally {
            setIsLoading(false);
        }
    };

    const detectGPU = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const gpu = await invoke<GPUInfo>('detect_gpu');
            setGpuInfo(gpu);

            const gpuTweaks = await invoke<GraphicsTweak[]>('get_gpu_tweaks', { gpuInfo: gpu });
            setTweaks(gpuTweaks);

            const defaultTweaks = gpuTweaks.reduce((acc, tweak) => {
                acc[tweak.id] = tweak.defaultValue;
                return acc;
            }, {} as {[key: string]: boolean});
            setSelectedTweaks(defaultTweaks);

        } catch (err) {
            setError(String(err));
            showNotification('GPU Detection Failed', String(err), true);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        detectGPU();
        detectRealGPU();
        loadDetectedGames();
    }, [detectGPU, detectRealGPU, loadDetectedGames]);

    const applyTweaks = async () => {
        if (!gpuInfo) {
            showNotification('Error', 'GPU information is not available.', true);
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const selectedIds = Object.keys(selectedTweaks).filter(id => selectedTweaks[id]);
            const result = await invoke<string>('apply_gpu_tweaks', {
                tweakIds: selectedIds,
                gpuInfo: gpuInfo
            });
            showNotification('Tweaks Applied', result);
        } catch (err) {
            setError(String(err));
            showNotification('Failed to Apply Tweaks', String(err), true);
        } finally {
            setIsLoading(false);
        }
    };

    const optimizeForGame = async (gameName: string) => {
        if (!gpuInfo) {
            showNotification('Error', 'GPU information is not available.', true);
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const name = gameName.trim() || customGame.trim();
            if (!name) {
                showNotification('Error', 'Please enter a game name or select a popular game.', true);
                return;
            }
            const profile = await invoke<GameOptimizationProfile>('optimize_for_game', {
                gameName: name,
                gpuInfo: gpuInfo
            });
            setGameOptimization(profile);
            setSelectedTweaks(prev => {
                const newSelected = { ...prev };
                profile.tweaks.forEach(tweakId => {
                    newSelected[tweakId] = true;
                });
                return newSelected;
            });
            showNotification('Optimization Profile Loaded', `Loaded ${profile.gpuProfile} profile for ${name}.`);
        } catch (err) {
            setError(String(err));
            showNotification('Game Optimization Failed', String(err), true);
        } finally {
            setIsLoading(false);
        }
    };

    const resetToDefault = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await invoke<string>('reset_gpu_settings');
            const defaultTweaks = tweaks.reduce((acc, tweak) => {
                acc[tweak.id] = tweak.defaultValue;
                return acc;
            }, {} as {[key: string]: boolean});
            setSelectedTweaks(defaultTweaks);
            setGameOptimization(null);
            showNotification('Settings Reset', result);
        } catch (err) {
            setError(String(err));
            showNotification('Failed to Reset Settings', String(err), true);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleTweak = (tweakId: string) => {
        setSelectedTweaks(prev => ({
            ...prev,
            [tweakId]: !prev[tweakId]
        }));
    };

    if (isLoading && !gpuInfo && !error) {
        return (
            <div className="graphics-tuner loading">
                <div className="loading-spinner"></div>
                <p>🔍 Detecting your GPU and optimizing settings...</p>
            </div>
        );
    }

    if (error && !gpuInfo) {
        return (
            <div className="graphics-tuner error-state">
                <h2>❌ GPU Detection Error</h2>
                <p>Could not detect GPU information. Please ensure your drivers are up to date and try again.</p>
                <pre>{error}</pre>
                <button onClick={detectGPU} className="refresh-btn">
                    🔄 Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="graphics-tuner">
            <div className="gpu-header">
                <div className="gpu-info-card">
                    <h2>🎮 Graphics Tuner</h2>

                    <div className="tab-navigation">
                        <button
                            onClick={() => setActiveTab('real')}
                            className={`tab-button ${activeTab === 'real' ? 'active' : ''}`}
                        >
                            🖥️ Real GPU Control
                        </button>
                        <button
                            onClick={() => setActiveTab('mock')}
                            className={`tab-button ${activeTab === 'mock' ? 'active' : ''}`}
                        >
                            🎛️ Smart Tweaks
                        </button>
                    </div>

                    {activeTab === 'real' && realGpuInfo && (
                        <div className="gpu-details real-gpu-details">
                            <div className="gpu-main-info">
                                <h3>{realGpuInfo.name} ({realGpuInfo.vendor})</h3>
                                <div className="real-gpu-badges">
                                    <span className={`performance-badge performance-${realGpuInfo.performanceLevel.toLowerCase()}`}>
                                        {realGpuInfo.performanceLevel.toUpperCase()}
                                    </span>
                                    {realGpuInfo.isOverclocked && (
                                        <span className="overclock-badge">⚡ OVERCLOCKED</span>
                                    )}
                                </div>
                            </div>
                            <div className="gpu-specs real-gpu-specs">
                                <div className="spec"><label>Driver:</label><span>{realGpuInfo.driverVersion}</span></div>
                                <div className="spec"><label>Total Memory:</label><span>{formatMemory(realGpuInfo.memoryTotal)}</span></div>
                                <div className="spec"><label>Used Memory:</label><span>{formatMemory(realGpuInfo.memoryUsed)}</span></div>
                                <div className="spec"><label>Core Clock:</label><span>{realGpuInfo.coreClock} MHz</span></div>
                                <div className="spec"><label>Memory Clock:</label><span>{realGpuInfo.memoryClock} MHz</span></div>
                                <div className="spec">
                                    <label>Temperature:</label>
                                    <span className={realGpuInfo.temperature > 80 ? 'warning' : ''}>
                                        {realGpuInfo.temperature.toFixed(1)} °C
                                    </span>
                                </div>
                                <div className="spec"><label>Utilization:</label><span>{realGpuInfo.utilization.toFixed(1)} %</span></div>
                                <div className="spec"><label>Power Usage:</label><span>{realGpuInfo.powerUsage.toFixed(1)} W</span></div>
                                <div className="spec"><label>Fan Speed:</label><span>{realGpuInfo.fanSpeed} %</span></div>
                            </div>
                            <button onClick={detectRealGPU} disabled={isLoading} className="refresh-btn">
                                {isLoading ? 'Detecting...' : '🔄 Re-detect Real GPU'}
                            </button>
                        </div>
                    )}

                    {activeTab === 'real' && !realGpuInfo && !isLoading && (
                        <div className="no-real-gpu">
                            <p>🎯 No real GPU detected. Showing smart recommendations instead.</p>
                            <button onClick={detectRealGPU} className="retry-real-gpu">
                                🔄 Try Real GPU Detection
                            </button>
                        </div>
                    )}

                    {activeTab === 'mock' && gpuInfo && (
                        <div className="gpu-details">
                            <div className="gpu-main-info">
                                <h3>{gpuInfo.name} ({gpuInfo.vendor})</h3>
                                <span className={`performance-badge performance-${gpuInfo.performanceLevel.toLowerCase()}`}>
                                    {gpuInfo.performanceLevel.toUpperCase()}
                                </span>
                            </div>
                            <div className="gpu-specs">
                                <div className="spec"><label>Driver:</label><span>{gpuInfo.driverVersion}</span></div>
                                <div className="spec"><label>Total Memory:</label><span>{formatMemory(gpuInfo.memoryTotal)}</span></div>
                                <div className="spec"><label>Used Memory:</label><span>{formatMemory(gpuInfo.memoryUsed)}</span></div>
                                <div className="spec"><label>Core Clock:</label><span>{gpuInfo.coreClock} MHz</span></div>
                                <div className="spec"><label>Memory Clock:</label><span>{gpuInfo.memoryClock} MHz</span></div>
                                <div className="spec"><label>Temperature:</label><span>{gpuInfo.temperature.toFixed(1)} °C</span></div>
                                <div className="spec"><label>Utilization:</label><span>{gpuInfo.utilization.toFixed(1)} %</span></div>
                            </div>
                            <button onClick={detectGPU} disabled={isLoading} className="refresh-btn">
                                {isLoading ? 'Detecting...' : '🔄 Re-detect GPU'}
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div className="tuner-content">
                {activeTab === 'real' && (
                    <>
                        {realGpuInfo && (
                            <div className="real-gpu-controls">
                                <h3>⚡ Real-time GPU Control</h3>
                                <div className="control-grid">
                                    <div className="control-group">
                                        <label>Power Limit (W)</label>
                                        <div className="control-inputs">
                                            <input
                                                type="number"
                                                value={gpuControls.powerLimit}
                                                onChange={(e) => setGpuControls({...gpuControls, powerLimit: e.target.value})}
                                                placeholder={realGpuInfo.powerUsage.toString()}
                                            />
                                            <button onClick={() => applyRealGpuTweak('power_limit', gpuControls.powerLimit)}>
                                                <Power className="w-4 h-4" />
                                                Set Power Limit
                                            </button>
                                        </div>
                                    </div>

                                    <div className="control-group">
                                        <label htmlFor="fan-curve-select">Fan Curve</label>
                                        <div className="control-inputs">
                                            <select
                                                id="fan-curve-select"
                                                value={gpuControls.fanCurve}
                                                onChange={(e) => setGpuControls({...gpuControls, fanCurve: e.target.value})}
                                            >
                                                <option value="quiet">Quiet</option>
                                                <option value="balanced">Balanced</option>
                                                <option value="aggressive">Aggressive Cooling</option>
                                            </select>
                                            <button onClick={() => applyRealGpuTweak('fan_curve', gpuControls.fanCurve)}>
                                                <Fan className="w-4 h-4" />
                                                Apply Fan Curve
                                            </button>
                                        </div>
                                    </div>

                                    <div className="control-group">
                                        <label htmlFor="overclock-select">Overclock Level</label>
                                        <div className="control-inputs">
                                            <select
                                                id="overclock-select"
                                                value={gpuControls.overclock}
                                                onChange={(e) => setGpuControls({...gpuControls, overclock: e.target.value})}
                                            >
                                                <option value="none">No Overclock</option>
                                                <option value="safe">Safe (5%)</option>
                                                <option value="moderate">Moderate (10%)</option>
                                                <option value="aggressive">Aggressive (15%)</option>
                                            </select>
                                            <button onClick={() => applyRealGpuTweak('overclock', gpuControls.overclock)}>
                                                <Zap className="w-4 h-4" />
                                                Apply Overclock
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="detected-games-section">
                            <h3>🎯 Auto-Detected Games ({detectedGames.length})</h3>
                            {detectedGames.length === 0 ? (
                                <div className="no-games">
                                    <Gamepad2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                                    <p>No games detected. Install some games to enable auto-optimization!</p>
                                    <button onClick={loadDetectedGames} className="scan-games-btn">
                                        🔍 Scan for Games
                                    </button>
                                </div>
                            ) : (
                                <div className="games-grid">
                                    {detectedGames.map(game => (
                                        <div key={game.path} className="game-card">
                                            <div className="game-info">
                                                <h4>{game.name}</h4>
                                                <p className="platform">{game.platform}</p>
                                                <p className="path">{game.path}</p>
                                            </div>
                                            <button
                                                onClick={() => optimizeGame(game)}
                                                disabled={isLoading || !game.needsOptimization}
                                                className={`optimize-btn ${game.needsOptimization ? 'needs-optimization' : 'optimized'}`}
                                            >
                                                {game.needsOptimization ? (
                                                    <><Zap className="w-4 h-4" />Optimize</>
                                                ) : (
                                                    <><CheckCircle className="w-4 h-4" />Optimized</>
                                                )}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </>
                )}

                {activeTab === 'mock' && (
                    <>
                        <div className="game-optimization-section">
                            <h3>🎯 Game-Specific Optimization</h3>
                            <p>Select a game to automatically apply the best settings for your GPU</p>

                            <div className="game-selection">
                                <div className="popular-games">
                                    {popularGames.map(game => (
                                        <button
                                            key={game}
                                            onClick={() => optimizeForGame(game)}
                                            disabled={isLoading || !gpuInfo}
                                            className="game-btn"
                                        >
                                            {game}
                                        </button>
                                    ))}
                                </div>

                                <div className="custom-game">
                                    <input
                                        type="text"
                                        value={customGame}
                                        onChange={(e) => setCustomGame(e.target.value)}
                                        placeholder="Or enter a custom game name..."
                                        disabled={!gpuInfo}
                                    />
                                    <button
                                        onClick={() => optimizeForGame(customGame)}
                                        disabled={isLoading || !gpuInfo || customGame.trim() === ''}
                                    >
                                        Optimize
                                    </button>
                                </div>
                            </div>

                            {gameOptimization && (
                                <div className="optimization-profile">
                                    <h4>🎮 {gameOptimization.gameName} - {gameOptimization.gpuProfile} Profile</h4>
                                    <p>Expected improvement:
                                        <span className={`improvement-${gameOptimization.expectedImprovement}`}>
                                            {gameOptimization.expectedImprovement.toUpperCase()}
                                        </span>
                                    </p>
                                    <div className="applied-tweaks">
                                        <strong>Applied tweaks:</strong>
                                        <ul>
                                            {gameOptimization.tweaks.map(tweakId => {
                                                const tweak = tweaks.find(t => t.id === tweakId);
                                                return tweak ? <li key={tweakId}>✅ {tweak.name}</li> : null;
                                            })}
                                        </ul>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="tweaks-section">
                            <div className="section-header">
                                <h3>⚙️ Graphics Tweaks ({Object.values(selectedTweaks).filter(Boolean).length} Selected)</h3>
                                <div className="section-actions">
                                    <button onClick={resetToDefault} disabled={isLoading || !gpuInfo} className="reset-btn">
                                        🔄 Reset to Default
                                    </button>
                                    <button onClick={applyTweaks} disabled={isLoading || !gpuInfo} className="apply-btn">
                                        {isLoading ? '⚡ Applying...' : '🚀 Apply Selected Tweaks'}
                                    </button>
                                </div>
                            </div>

                            {tweaks.length === 0 && !isLoading && (
                                <p className="no-tweaks-message">
                                    No specific tweaks found for your GPU performance level ({gpuInfo?.performanceLevel?.toUpperCase()}).
                                </p>
                            )}

                            <div className="tweaks-grid">
                                {tweaks.map(tweak => (
                                    <div key={tweak.id} className={`tweak-card ${selectedTweaks[tweak.id] ? 'selected' : ''}`}>
                                        <div className="tweak-header">
                                            <h4>{tweak.name}</h4>
                                            <div className="tweak-meta">
                                                <span className={`impact-badge impact-${tweak.impact.toLowerCase()}`}>
                                                    {tweak.impact.toUpperCase()} IMPACT
                                                </span>
                                                <span className={`risk risk-${tweak.risk.toLowerCase()}`}>
                                                    RISK: {tweak.risk.toUpperCase()}
                                                </span>
                                            </div>
                                        </div>

                                        <p className="tweak-description">{tweak.description}</p>

                                        <div className="tweak-category">
                                            <span className="category-tag">{tweak.category}</span>
                                            <span className="recommended-for">
                                                Recommended for: {tweak.recommendedFor.map(l => l.toUpperCase()).join(', ')}
                                            </span>
                                        </div>

                                        <label className="tweak-toggle">
                                            <input
                                                type="checkbox"
                                                checked={selectedTweaks[tweak.id] || false}
                                                onChange={() => toggleTweak(tweak.id)}
                                                disabled={isLoading}
                                            />
                                            <span className="toggle-slider"></span>
                                            <span className="toggle-text">
                                                {selectedTweaks[tweak.id] ? 'ENABLED' : 'DISABLED'}
                                            </span>
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="stats-section">
                            <div className="stat-card">
                                <h4>Total Tweaks</h4>
                                <div className="stat-value">{tweaks.length}</div>
                            </div>
                            <div className="stat-card">
                                <h4>High Impact Tweaks Selected</h4>
                                <div className="stat-value">
                                    {tweaks.filter(t => selectedTweaks[t.id] && t.impact === 'high').length}
                                </div>
                            </div>
                            <div className="stat-card">
                                <h4>High Risk Tweaks Selected</h4>
                                <div className="stat-value risk-high-stat">
                                    {tweaks.filter(t => selectedTweaks[t.id] && t.risk === 'high').length}
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default GraphicsTunerTab;