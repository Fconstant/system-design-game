# Task ordering lens

Review each stage in task order.

- **Checks stay runnable.** Every section ends with its relevant focused check; the complete change ends with `bun run validate`.
- **Dependencies are ordered.** Flag a task that removes or renames something a later task still reads, or builds behavior before its test when the plan calls for test-first.
- **Observable behavior is checked.** Include a local check when a person can observe the behavior; explain why it is skipped when no application surface exists.
- **No hidden manual work.** Name required credentials, access or user-only steps explicitly; keep deploy verification out unless the change has a real deploy workflow.
