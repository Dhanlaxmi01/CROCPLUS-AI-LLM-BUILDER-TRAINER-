# CROCPLUS v0.2.0 Manual Test Checklist (48 Checks)

## 1. App Shell & Navigation
- [ ] 1.1 Home page loads with hero banner and quick prompts
- [ ] 1.2 Top navigation links switch views correctly
- [ ] 1.3 Sidebar opens and closes on mobile / desktop
- [ ] 1.4 Dark / light theme toggle operates smoothly
- [ ] 1.5 View switching resets scroll position to top
- [ ] 1.6 Error boundary catches simulated view failure without crashing entire app
- [ ] 1.7 Reload button in ErrorBoundary restores view cleanly
- [ ] 1.8 Copy diagnostic report button copies stack trace to clipboard

## 2. LLM Builder Wizard
- [ ] 2.1 Domain selector updates architecture presets
- [ ] 2.2 Parameter slider reflects memory & GPU node estimates
- [ ] 2.3 Generate Architecture button calls `/api/generate-architecture` via `postJson`
- [ ] 2.4 Server failure shows friendly error banner with "Retry" button
- [ ] 2.5 Validation flags empty model name or invalid parameter counts
- [ ] 2.6 Launching training adds model to registry and redirects to Dashboard

## 3. Playground & Chat
- [ ] 3.1 Model dropdown lists all currently active architectures
- [ ] 3.2 Temperature & Top-P sliders respond to input
- [ ] 3.3 Prompt submission triggers `/api/chat-model`
- [ ] 3.4 Honest `SIMULATION` badge displays clearly
- [ ] 3.5 Latency and tokens/sec metrics calculate accurately
- [ ] 3.6 Copy response button displays temporary checkmark
- [ ] 3.7 Server disconnect displays error message with Retry option

## 4. Live Training Dashboard & Telemetry
- [ ] 4.1 Step increment updates loss curve accurately
- [ ] 4.2 Pause / Resume training toggle works without re-creating timers
- [ ] 4.3 Checkpoint creation commits new entry to model checkpoint list
- [ ] 4.4 SimulationBadge is visible on simulated training metrics
- [ ] 4.5 FinOps budget auto-pause warns before ceiling breach
- [ ] 4.6 Audit log hash is generated upon checkpoint commit

## 5. In-Browser Real Neural Engine (ZeroCostStudio)
- [ ] 5.1 Real Float32Array tensor allocation succeeds on user text
- [ ] 5.2 Attention matrix multiplication runs on CPU/WebGPU without NaN
- [ ] 5.3 Step counter advances with real cross-entropy loss dropping
- [ ] 5.4 Autoregressive sampling displays updated token predictions
- [ ] 5.5 "Download Real .safetensors" generates valid binary file
- [ ] 5.6 Total cost shows permanent ₹0.00 guarantee

## 6. Multi-Agent Autonomous Swarm
- [ ] 6.1 1-click launch initiates 10-agent execution flow
- [ ] 6.2 Agent cards transition from idle -> working -> completed
- [ ] 6.3 Cycle counter advances across all 3 optimization passes
- [ ] 6.4 Terminal log streams agent activity without memory buildup
- [ ] 6.5 Completed model registers into registry for immediate chat

## 7. Data Quality Studio & Tokenizer Studio
- [ ] 7.1 Text input previews BPE token fertility ratio
- [ ] 7.2 Devanagari Hindi text shows compression advantage
- [ ] 7.3 MinHash deduplication analysis calculates clean token percentage
- [ ] 7.4 PII scrubbing count updates based on strictness selector

## 8. Evaluation Harness & Model Arena
- [ ] 8.1 Benchmark evaluation displays MMLU, GSM8K, and HumanEval scores
- [ ] 8.2 Side-by-side arena compares Model A and Model B prompts
- [ ] 8.3 Simulation badges indicate synthetic benchmark projections

## 9. Cluster Manager & Security RBAC
- [ ] 9.1 Cluster node statuses display health and temperature metrics
- [ ] 9.2 RBAC user roles (Admin, ML Engineer, Viewer) update properly
- [ ] 9.3 Settings modal supports Escape key and traps focus inside dialog
