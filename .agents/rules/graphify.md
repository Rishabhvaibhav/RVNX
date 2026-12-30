---
trigger: always_on
description: Always use graphify-out/graph.json to understand code logic and update graphify after code changes.
---

# Graphify Knowledge Graph Rules

- Always consult `graphify-out/graph.json` (and `graphify-out/GRAPH_REPORT.md` when helpful, or CLI commands like `graphify explain`, `graphify path`) first to understand code structure, relationships, and logic before making edits or answering architecture questions.
- After making any code changes in `RVNX`, always run `graphify update .` inside `RVNX` to rebuild and keep `graphify-out/graph.json`, `graphify-out/graph.html`, and `graphify-out/GRAPH_REPORT.md` up to date.
