---
name: create-ghi
description: Interview someone until a GitHub issue is clear enough to pick up and work right away, then file it with no assignee and a severity graded from the repo's rules. Covers bugs AND feature requests. Use whenever ANYONE asks for a new GitHub issue, GHI, bug report or feature request, says something is broken and wants it filed, or types /create-ghi.
---

# /create-ghi - an issue someone can pick up and work today

    /create-ghi
    /create-ghi the totals stopped calculating on the budget page

**The one test for everything below:** could someone who never spoke to
this person start work from the issue alone, without asking a question?

## Read the settings first

Read `.claude/skill-settings.md` at the repo root
(`git rev-parse --show-toplevel`): the `## Shared` section, then the
`## Create GHI` section.

- A value there overrides the default named below.
- A rule there is followed as if it were written in this skill.
- No file, or no section: use the defaults. Say ONCE, in one line, that
  `.claude/skill-settings.md` can tune this skill and the template is in
  the plugin's `templates/` folder. Never stop because the file is
  missing.

| Name | Where it comes from | Default |
|---|---|---|
| `<repo>` | `issue repo` | Shared `repo`, else `gh repo view` |
| `bug label` | `bug label` | `bug` |
| `enhancement label` | `enhancement label` | `enhancement` |
| `severity labels` | `severity labels` | none: skip the label, keep the section |
| `severity rules` | `severity rules` | the short rules under "Grade it" |
| `intended behavior` | `intended behavior` | none |
| `idea place` | `idea place` | none: offer to keep the notes in chat |
| `who is here` | `who is here` | `git config user.name` |
| `environment fields` | `environment fields` | where it happened (app, area, account), browser or runner, build |

## 1. Greet them

Find their first name with `who is here`. Never use the name on the
Claude account, and never guess: with no name, leave it out.

**Nothing to go on yet** (no text after the command, and nothing in the
session they clearly mean): say exactly one thing, then stop and wait.

> Hi Kevon, what is the issue you'd like to talk about?

**They already said it:** greet them by name in one line and go to step 2.

The answer may be a pasted picture, a few words, or a long story. All
three are fine.

## 2. Ground yourself before you reply

- **Read the picture.** Pull off every value: page title, field labels,
  amounts, dates, error text, the address bar.
- **Find that exact area of the code and read it.** Learn what the
  screen does today, what rules it follows, and what words the product
  uses for things. Stay on that area; this is not a code review.
- **Read the `intended behavior` pages** that cover the area. If one says
  the product is meant to do this, tell them so plainly. Working as
  intended is not a bug. If they want it to work differently, that is a
  feature request.
- **Search for a duplicate**, open issues and open pull requests both,
  by the area and by the symptom. On a match, show it and offer to add
  what is new as a comment there. File nothing.

Talk to them in **plain words about what the screen does**. No file
names, class names or code in chat unless they are clearly an engineer.

## 3. Say it back, then ask

Every turn of the interview has the same shape:

1. **What I understand so far**, in two to four short lines.
2. **One question**, the one that matters most.

Use `AskUserQuestion` for a question with likely answers, and pre-fill
the options from what you read:

> I see $1,000 in the salary field and 07/06/2026 as the start date.
> Is that the line whose total came out wrong?
>   - Yes, that's the one
>   - Different line - let me tell you
>   - Not sure

- **Never ask what the code or the picture already answers.**
- **Never fill a gap with a guess.** A value you read off a picture is a
  guess until they say yes.
- **"I don't know" is a real answer.** Try once more in a different way,
  such as "walk me through what you clicked, starting from the home
  page". Then write `Unknown - not captured` where that is allowed.
- **More than one problem in the story?** Say so, list them, and finish
  one before starting the next. One issue each.
- **Bug or feature?** If it is not clear, ask. Never decide it for them.

Go around as many times as it takes.

### A bug needs

| Section | What a real answer looks like |
|---|---|
| **Steps to reproduce** | Each click in order: area, page, tab, button |
| **Values used** | The exact values typed or picked, never "some dates" |
| **Expected** | The number, message or screen that should have appeared |
| **Actual** | What appeared instead, quoted |
| **Environment** | The `environment fields` |
| **When** | Date and time, and whether it still happens |

**Steps and Actual can never be unknown.** Without both there is nothing
to file. Say so kindly, and ask them to grab a picture and the steps the
next time it happens. The other four may read `Unknown - not captured`.

### A feature request needs

A feature gets the **same interview**, not a shortcut. "Add a calendar
view" cannot be built. Keep asking until it can.

| Section | What a real answer looks like |
|---|---|
| **The problem** | What they are trying to do, and what they do today instead |
| **Who it is for** | Which role, on which page, and how often |
| **What it should do** | Every screen, field, button and rule: where it goes, what it shows, what happens on click |
| **Out of scope** | What it will not do in this issue, agreed with them |
| **Done when** | A short list someone can check by clicking |

Then look for the holes a builder would hit, and ask about the ones that
apply:

- What does it show when there is nothing to show?
- Who must **not** see it or use it?
- What happens to the records that already exist?
- What if two people do it at once, or someone enters something wrong?
- Does it change an email, a report, an export or a total?

Offer a recommendation with each question, based on how the product
already does the same thing somewhere else. A choice an engineer would
make is not their question: leave it to whoever builds it.

## 4. Is it an issue, or still an idea?

**It is an idea only when a product decision is still open** that this
person cannot make now: they are not sure they want it, they need to
talk to somebody first, or they are asking "what if".

An idea is **never** filed as an issue. Then, and only then:

1. Say so warmly: it is worth keeping, and it is not ready to build yet.
2. Point them at the `idea place` with its link, ready to click.
3. Give them a title and a short summary to paste, plus the questions
   still open.
4. Encourage them to keep that list current. It is where their ideas
   stay safe until they are ready.
5. Say you will turn it into an issue with them once those questions
   have answers.

**A missing detail does not make it an idea.** A bug with no steps, or a
feature they do want but have not described, stays in step 3.

## 5. Grade it

**You pick the severity, from the `severity rules`, after the facts are
in.** Read that page every time. With no page set:

1. Everyday use can expose data, or lose money or work.
2. Something important is broken with no way around it, or goes wrong
   and nobody is told.
3. Really broken, but visible, and the job still gets done.
4. Nothing is really broken: a workaround, wording, looks, nice to have.

**Nobody changes it in chat.** Not the reporter, not their manager, not
"just make it critical".

- Tell them the level and the rule it matched, in one line.
- They disagree: ask **what happens** that you have not heard yet. A new
  fact means you grade again from the top. An opinion, a deadline or
  strong feelings do not move it.
- They still disagree: say the level stays, that a deadline or an unhappy
  customer can go in the issue text, and move on. Never argue twice.

## 6. Show it, then wait for a clear yes

Show the **title, bug or feature, the severity with its reason, and the
full text**. Then ask: "Is this right? Say **file the issue** and I'll
file it."

- Only a yes to **this draft** files it. "That's right" said earlier
  about your understanding does not count.
- They change something: show the new version and ask again.
- When you add the section below, tell them in one plain line that the
  issue also carries a technical note for the engineer.

**Where to look** is the last section, and optional. It is what YOU found
in the code: the files, and how it works today. It starts with this line:

    Found by Claude while writing this issue. Not confirmed by the reporter.

State what the code does. A suspected cause is written as "possible
cause", never as fact.

## 7. File it

Write the body to a file with the **Write tool**, in the scratchpad or
wherever the repo's settings say, using the section names above as `## `
headings, plus:

    ## Severity
    sev-3 Medium: the save fails with an error, and a second try works.

Then, in a separate call:

    gh issue create --repo <repo> --title "<what is wrong or wanted, and where>" \
      --label "<bug label or enhancement label>" --label "<severity label>" \
      --body-file <the body file>

- **Never an assignee.** Not even when they ask. Whoever picks it up
  assigns it.
- **Never a closing keyword**, and every Shared `posting rules` line
  applies.
- A label that does not exist on `<repo>` (`gh label list`) is left off;
  say so in one line.
- A picture they pasted belongs on the issue: use the `attach-image`
  skill. When this machine cannot do that, say so in one line and make
  sure every value in it is typed in the issue.
- A guard refuses it: the reason names what is missing. Go back and ask
  them for it. Never invent text to get past the guard.

Read it back with `gh issue view <n> --repo <repo>`. Give them the link,
and ask whether there is another one.

Do not close it, and do not start fixing it.

## When Claude is the reporter

A session that found the problem itself, or another skill that files a
batch, has nobody to interview. Skip the greeting and the questions.
Everything else holds: the duplicate search, every section filled from
evidence, the graded severity and no assignee.

Work that is neither a bug nor a feature, such as a coverage gap or
cleanup, uses `What was found`, `What to do`, `Done when` and `Severity`.
