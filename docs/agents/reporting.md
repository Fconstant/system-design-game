# Reporting and developer input

## Reports

Lead with any decision or check needed from the developer, then give the necessary context and concise completion evidence. Name checks and their actual results; do not claim unobserved outcomes.

## Queue of open items

When several independent decisions or checks await the developer, store them one per file under `.tmp/pending/<session>/` using `bun run pending`. Show one item at a time. Resolve answered items with `bun run pending done` and then show the next item.
