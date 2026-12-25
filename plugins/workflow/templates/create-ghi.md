## Create GHI

Read by /create-ghi. Every line is optional. Names and pronouns come
from Shared `people`.

- issue repo: <owner/name>
  - Where the issue is filed. Default: Shared `repo`, else `gh repo view`.
- bug label: bug
  - Label put on a bug. Left off if the repo has no such label. Default: `bug`.
- enhancement label: enhancement
  - Label put on a feature request. Left off if the repo has no such label. Default: `enhancement`.
- severity labels: <label>, <label>, <label>, <label>
  - Worst first, exactly as the repo spells them. Default: none, and no severity label is set.
- severity rules: <path>
  - The page that says what each severity means. Default: the short rules in the skill.
- intended behavior: <path>
  - The pages that say how the product is meant to work. A report they explain is not a bug. Default: none.
- idea place: <name>, <link>
  - Where someone keeps an idea that is not ready to build. Default: none.
- who is here: <how to find the person's first name>
  - Used for the greeting. Default: `git config user.name`.
- environment fields: where it happened (app, area, account), browser or runner, build
  - What the Environment section asks for. Default: as shown.
- always use: <name>
  - A reporter to take extra care with. One line per person. Everyone's new issues go through this skill. Default: none.
- Plain bullet rules here are followed as if written in the skill, for example where a reporter's own preferences live.
