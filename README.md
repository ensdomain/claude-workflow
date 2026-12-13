# Claude workflow

Our Claude Code setup: the working rules (with token budgets), settings, habits, and the video engine.

## Install (Windows)
You need Claude Code, Git, Node.js 18+, Python 3.10+ and ffmpeg.
```
git clone https://github.com/ensdomain/claude-workflow
cd claude-workflow
powershell -ExecutionPolicy Bypass -File install.ps1
```
This installs the rules and settings into `~/.claude/` (backing up yours) and the `reverse-video` and `style-short` skills.
For `reverse-video`'s one-time Python setup, see its README in `~/.claude/skills/reverse-video/`, or ask Claude to "set up the reverse-video skill".

## What's here
| Path | What |
|---|---|
| `claude/CLAUDE.md` | The 12 rules Claude follows in every project |
| `claude/settings.json` | Model, effort and permission mode |
| `memory-starter/` | Our general lessons as ready-made memories (installed for you) |
| `WORKFLOW.md` | How to work with Claude without burning tokens, memory, how to build things |
| `video/` | Video engine and style rules |

## Updates
`git pull`, then run `install.ps1` again.
