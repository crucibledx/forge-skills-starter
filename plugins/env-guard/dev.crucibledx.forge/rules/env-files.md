---
paths:
  - '**/.env*'
---

Environment files hold local secrets. Never print, copy or commit the values in a `.env` file. When a change needs a
new variable, add it with a placeholder value to `.env.example` and tell the user to set it in their own `.env`.
