# Claude workflow

Our Claude Code setup: the working rules (with token budgets), settings, habits, and the video engine.

## Install (Windows)
You need Claude Code, Git, Node.js 18+, Python 3.10+ and ffmpeg.
```
git clone https://github.com/ensdomain/claude-workflow
cd claude-workflow
powershell -ExecutionPolicy Bypass -File install.ps1
```
This installs the rules and settings into `~/.claude/` (backing up yours), our enhanced `style-short` skill, the original `reverse-video` skill, and the starter memory.
For `reverse-video`'s one-time Python setup, see its README in `~/.claude/skills/reverse-video/`, or ask Claude to "set up the reverse-video skill".

## What's here
| Path | What |
|---|---|
| `claude/CLAUDE.md` | The 12 rules Claude follows in every project |
| `claude/settings.json` | Model, effort and permission mode |
| `memory-starter/` | Our general lessons as ready-made memories (installed for you) |
| `WORKFLOW.md` | How to work with Claude without burning tokens, memory, how to build things |
| `bornrich-engine/` | The BornRich video engine: all the code, learning with every video |
| `skills/style-short/` | Our enhanced video skill (installed for you): Shorts + long videos, production playbook |

## Updates
`git pull`, then run `install.ps1` again.
