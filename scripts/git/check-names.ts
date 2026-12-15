// Naming rules of AGENTS.md (Git). One owner for the commit-msg hook and ship.ts.
//   bun scripts/git/check-names.ts commit-subject "<subject>"   fails on a subject outside the format
//   bun scripts/git/check-names.ts branch "<name>"              only warns about an unusual name, never fails
import { fail, warn } from "../lib/repo.ts";

const types = "feat|fix|chore|docs|ci|refactor|test|style|perf|build|revert";
const subjectRe = new RegExp(`^(${types})(\\([A-Za-z0-9._-]+\\))?!?: [^ ].*$`);
const branchRe = /^(main|(feat|fix|chore|ci|docs)\/[A-Za-z0-9][A-Za-z0-9._-]*)$/;
const passthrough = ["Merge ", 'Revert "', 'Reapply "', "fixup! ", "amend! ", "squash! "];

export function subjectProblem(subject: string): string | null {
  if (passthrough.some((prefix) => subject.startsWith(prefix))) return null;
  return subjectRe.test(subject) ? null : `'${subject}' is not 'type(scope): subject'`;
}

export function isUsualBranch(name: string): boolean {
  return branchRe.test(name);
}

if (import.meta.main) {
  const [kind = "", value = ""] = process.argv.slice(2);
  if (kind === "commit-subject") {
    const problem = subjectProblem(value);
    if (problem)
      fail(
        "check-names",
        "commit-subject",
        problem,
        `type is one of ${types.replaceAll("|", ", ")}; scope is the area`,
      );
  } else if (kind === "branch") {
    if (!isUsualBranch(value))
      warn(`'${value}' is not a usual branch name; prefer feat|fix|chore|ci|docs/<slug>`);
  } else {
    fail(
      "check-names",
      "usage",
      `unknown kind '${kind}'`,
      "use check-names.ts commit-subject|branch <value>",
    );
  }
}
