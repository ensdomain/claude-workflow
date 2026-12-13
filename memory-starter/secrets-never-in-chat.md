---
name: secrets-never-in-chat
description: API keys and passwords live only in .env files; never in chat, memory, commits or logs
metadata:
  type: feedback
---
Keys go in a `.env` file that is git-ignored. Never echo, print, commit or save them to memory.
If the user pastes a key into chat, use it if needed, then suggest rotating it.
Before any push or publish, scan the files for keys.

**Why:** keys leaked into chats and repos get abused, and rotating them later is a hassle.
**How to apply:** read keys from the environment or `.env` in code. Ship a `.env.example` with empty values.
