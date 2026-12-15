# Coding patterns

Read before writing or changing code. Follow established patterns where the code already has them.

## Language

Code, identifiers, file and folder names, routes, API paths, field names and error codes use English. User-visible text follows the product's chosen language.

## Comments

Match the comment density and idiom nearby. A comment explains a non-obvious constraint or why; it does not narrate a change or repeat the code.

## Structure

- Keep files small and single-purpose. Split code when a module mixes concerns or becomes difficult to navigate.
- Put code with the responsibility it serves. Extract shared logic when multiple real callers need the same rule; avoid speculative abstractions.
- Name domain values once near the type or module that owns them. Avoid magic values for statuses, limits and error codes.

## Frontend and backend

Frontend patterns will be recorded when the first application code lands. Backend patterns will be recorded when the first application code lands.

## Tests

Test behavior visible to a caller or user, not internal calls. Prefer fakes at external boundaries over mocks of implementation details. Add deterministic isolated tests for new behavior and fixed bugs.

## Scripts

- Repository scripts live under `scripts/<area>/` and are TypeScript executed by Bun. Areas: `dev/`, `docs/`, `ci/`, `git/`, `agents/` and `lib/`.
- Place `bun:test` tests beside their script as `<name>.test.ts`; run them with `bun test scripts`.
- Use `scripts/lib/repo.ts` for the checkout root, warnings and the error format `<script> [<kind>]: <problem>; <fix>`. Use `scripts/lib/testing.ts` for isolated script tests.
- Do not place files directly in `scripts/`; `scripts/lib/layout.test.ts` enforces this.
- Scripts must work on Linux and macOS. Avoid platform-specific command flags when Bun or Node APIs suffice.

## Local checks

Until the application exists, no local app check applies. Once a screen is observable, run the application and verify the changed behavior in a browser; name the steps in its change tasks.

## CI

Keep `.github/workflows/` lean. Run focused validation for changed areas locally; run `bun run validate` before finishing a complete change.

## Generated files and checks

Never hand-edit generated files. Regenerate with their owning tool and check for drift with `bun run validate:docs`. Before finishing, run the checks for the area touched: `bun run validate:docs` or `bun run validate:scripts`; `bun run validate` runs both.
