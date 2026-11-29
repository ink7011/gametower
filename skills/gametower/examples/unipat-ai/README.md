# Demo World: UniPat and AI Data & Evaluation Infrastructure

This demo illustrates how GameTower can map a company-specific research question into an industry world. UniPat AI is used here as one validation case — GameTower is not limited to this company or topic. This is not the skill itself and is not a canonical template.


## Core question
Where does UniPat fit into the AI data, model evaluation, benchmark, agent environment, and AI-for-science landscape—and what technical, commercial, and reputational forces shape its position?

## Initial regions
- AI Data Infrastructure
- Training Data and Expert Data
- Synthetic Data
- Model Evaluation and Benchmarking
- Agent Harness and Environment
- RL and post-training
- AI for Science
- Players and business models
- PR, reputation, and trust

## Suggested quests
1. Benchmark vs evaluation vs environment: distinguish the concepts and their roles.
2. Agent evaluation: why long-horizon tasks and real environments matter.
3. Company positioning: map UniPat's public products to the value chain and verify with primary sources.

Research status: starter map only. Update claims and source links as research progresses.

## Interactive atlas

This research has been rendered into an interactive knowledge atlas: `atlas/` in this folder.

- Orbital world map with 7 knowledge regions, 105 linked nodes, and 176 connections
- Constellation view per region (drag to pan, double-click to reset)
- Node detail panel with graded points (【事实】fact / 【分析】analysis), connections, and sources
- Global search across nodes and the 11 original research documents
- 8 guided quests and a 4-tier source library
- Fully static: HTML + CSS + vanilla JS + JSON; no framework, no backend

**Run locally:**

```bash
cd skills/gametower/examples/unipat-ai/atlas
python3 -m http.server 8410
# open http://127.0.0.1:8410
```

Or open the self-contained offline build directly in a browser (no server needed):

- `atlas/UniPat_Atlas_Offline.html` (data and all research documents embedded)

**Live on GitHub Pages:** https://ink7011.github.io/gametower/skills/gametower/examples/unipat-ai/atlas/

To rebuild the offline single-file version after editing content: `python3 atlas/tools/build_standalone.py`.
