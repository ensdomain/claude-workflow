# How we work with Claude

`claude/CLAUDE.md` holds the 12 rules. The installer puts it in `~/.claude/`, so Claude follows it in every project.
This page covers the habits around the rules.

## Don't burn tokens
- The rules set budgets: about 4,000 tokens per task and 30,000 per session. Claude must say when it's close.
- One job per chat. When a job is done, or the chat gets long, start a new chat (`/clear`).
  Long chats re-send everything on every message, which is the biggest cost.
- Ask for small, specific changes ("fix the map labels in ch3"), not "improve everything".
- Let code do the mechanical work (rule 5). Claude is for judgment: writing, choosing, reviewing.
- Point Claude at the exact files. Don't make it search the whole disk.
- Settings use Opus at high effort, which is strong but costly. For simple tasks, switch to a cheaper model with `/model`.
  You can also lower the effort in `~/.claude/settings.json` (`"effortLevel": "medium"`).
- Don't paste huge logs. Paste the error lines.

## Memory (and why it stays cheap)
Claude keeps notes between chats in `~/.claude/projects/<project>/memory/`.
- `MEMORY.md` is the index: one line per memory. It loads at the start of every chat, so keep it short.
- Each fact lives in its own small file, which is only opened when it's relevant. That's what keeps memory from burning tokens.
- The installer adds a starter set of our lessons (`memory-starter/`) to your main work folder.
  For another folder, open Claude there and say "copy the memories from claude-workflow/memory-starter into your memory".
- Delete or fix wrong memories: say "forget that ..." or "update the memory about ...".
- Keep `CLAUDE.md` under ~200 lines. Past that, Claude starts skipping rules.
- Say "remember that ..." for anything it should know next time: a preference, a decision, a lesson.
- Corrections stick best when you give the reason ("no glow, it looks cheap").
- Never put passwords or API keys in memory or chat. Keys go in a `.env` file.

## Building anything
1. Say what "done" looks like before starting (rule 4).
2. Claude states its assumptions and asks when something is unclear (rule 1).
3. Small steps, with a checkpoint after each: what's done, what's verified, what's left (rule 10).
4. Get approval on a still, mockup or plan before the expensive part (animating, deploying).
5. "Done" means checked. If something was skipped, Claude says so (rule 12).

## Videos
See `bornrich-engine/README.md`.
