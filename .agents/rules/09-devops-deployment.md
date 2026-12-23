---
trigger: model_decision
description: Apply for CI/CD, environments, migrations deployment, backups or monitoring.
---
# DevOps
- Separate Supabase projects and credentials for staging, UAT (if used) and production; local uses the CLI.
- CI must pass before deploy. Apply migrations to staging first.
- Production migrations need explicit approval and a verified backup.
- Prefer backward-compatible (expand, then contract) changes.
- Never run `db reset` or destructive SQL against a remote project without approval.
