import { expect, mock, test } from 'claude-code/testing'
import type { On } from 'claude-code/testing'
import { commitsOf, dirtyOf, firstLine, ghiArgs, ghiCommand, isClear, repoOf, threadsOf } from '../hooks/wrapup.ts'
import type { Report } from '../types'

const report = (over: Partial<Report> = {}): Report => ({
  place: '4740-wrapup', branch: 'claude/4740-wrapup', issue: 4740, dirty: [], unpushed: [], upstream: true, threads: [], unread: [], ...over,
})

test('git output is read into files and commits', () => {
  expect(dirtyOf(' M a.ts\r\n?? b/c.ts\n')).toEqual(['a.ts', 'b/c.ts'])
  expect(dirtyOf('')).toEqual([])
  expect(commitsOf('abc123 first one\ndef456 second\n')).toEqual([
    { sha: 'abc123', subject: 'first one' },
    { sha: 'def456', subject: 'second' },
  ])
})

test('a thread keeps its first readable line', () => {
  expect(firstLine('<!-- pr-review -->\n\n**nit:** rename `x`\nmore')).toBe('nit: rename x')
  expect(firstLine('y'.repeat(200)).length).toBe(160)
})

test('only unresolved threads are kept', () => {
  const json = JSON.stringify({
    data: { repository: { pullRequest: { reviewThreads: { nodes: [
      { isResolved: true, comments: { nodes: [{ path: 'a.ts', line: 1, body: 'done', url: 'u1' }] } },
      { isResolved: false, comments: { nodes: [{ path: 'b.ts', line: null, body: 'still open', url: 'u2' }] } },
    ] } } } },
  })
  expect(threadsOf(json)).toEqual([{ path: 'b.ts', line: undefined, text: 'still open', url: 'u2' }])
})

test('repo and clear state', () => {
  expect(repoOf('https://github.com/acme/app/pull/4818')).toEqual({ owner: 'acme', repo: 'app' })
  expect(isClear(report())).toBe(true)
  expect(isClear(report({ pr: { number: 1, state: 'OPEN', title: 't', url: 'u' } }))).toBe(false)
  expect(isClear(report({ pr: { number: 1, state: 'MERGED', title: 't', url: 'u' } }))).toBe(true)
  expect(isClear(report({ dirty: ['a'] }))).toBe(false)
})

test('the GHI request names the PR and the issue, and needs open threads', () => {
  const pr = { number: 4819, state: 'OPEN', title: 'band: /wrapup', url: 'https://github.com/acme/app/pull/4819' }
  const threads = [{ path: 'a.ts', line: 3, text: 'nit: rename', url: 'https://t/1' }]
  expect(ghiArgs(report({ pr, threads }))).toBe('the open review threads on https://github.com/acme/app/pull/4819, as one issue. Refs #4740')
  expect(ghiArgs(report({ pr, threads: [] }))).toBeUndefined()
})

test('the skill is found under its own name or its plugin name', () => {
  expect(ghiCommand(['/shipit', '/workflow:create-ghi'])).toBe('workflow:create-ghi')
  expect(ghiCommand(['workflow:create-ghi', 'create-ghi'])).toBe('create-ghi')
  expect(ghiCommand(['shipit'])).toBeUndefined()
})

const PANE = { component: 'Pane', requestId: 'band-wrapup', props: { title: 'Wrap up', isFocused: false, bodyColumns: 120, placement: 'dock' } } as const

type Run = { exitCode: number; stdout?: string; stderr?: string }

function world(on: On, answers: (argv: string[]) => Run, commands: string[] = []) {
  const runs: string[][] = []
  const sent: string[] = []
  const toasts: string[] = []
  on('session.id', () => ({ value: 'me' }) as never)
  on('session.cwd', () => ({ value: 'C:/repo/Worktrees/4740-wrapup' }) as never)
  on('session.start', (_$, e) => ({ cwd: (e as { cwd: string }).cwd }) as never)
  on('env.get', () => ({ value: undefined }) as never)
  on('command.register', () => ({ value: undefined }) as never)
  on('command.list', () => ({ value: commands.map(name => ({ name })) }) as never)
  on('command.run', (_$, e) => {
    const c = e as { command: string; args?: string }
    sent.push(`${c.command} ${c.args ?? ''}`)
    return { text: '' } as never
  })
  on('fs.list', () => ({ value: [] }) as never)
  on('fs.write', () => ({ value: undefined }) as never)
  on('ui.open', () => ({ value: undefined }) as never)
  on('ui.log', () => ({ value: undefined }) as never)
  on('ui.toast', (_$, e) => {
    toasts.push(JSON.stringify(e))
    return { value: undefined } as never
  })
  on('process.run', (_$, e) => {
    const argv = [...(e as { argv: string[] }).argv]
    runs.push(argv)
    const a = answers(argv)
    return { value: { exitCode: a.exitCode, stdout: a.stdout ?? '', stderr: a.stderr ?? '', isStdoutTruncated: false, isStderrTruncated: false } } as never
  })
  return { runs, sent, toasts }
}

async function settle(clock: { advance: (ms: number) => Promise<void> }) {
  for (let i = 0; i < 50; i++) await clock.advance(0)
}

const THREADS = JSON.stringify({
  data: { repository: { pullRequest: { reviewThreads: { nodes: [
    { isResolved: false, comments: { nodes: [{ path: 'hooks/x.ts', line: 7, body: 'nit: tidy this', url: 'https://t/7' }] } },
  ] } } } },
})

function busy(argv: string[]): Run {
  const s = argv.join(' ')
  if (s.startsWith('git rev-parse --show-toplevel')) return { exitCode: 0, stdout: 'C:/repo/Worktrees/4740-wrapup\n' }
  if (s.startsWith('git rev-parse --abbrev-ref')) return { exitCode: 0, stdout: 'claude/4740-wrapup\n' }
  if (s.startsWith('git status')) return { exitCode: 0, stdout: ' M hooks/register.tsx\n' }
  if (s.startsWith('git log --oneline @{u}..HEAD')) return { exitCode: 0, stdout: 'abc1234 wip\n' }
  if (s.startsWith('gh pr view')) return { exitCode: 0, stdout: JSON.stringify({ number: 4819, state: 'OPEN', title: 'band: /wrapup', url: 'https://github.com/acme/app/pull/4819' }) }
  if (s.startsWith('gh api graphql')) return { exitCode: 0, stdout: THREADS }
  if (s.startsWith('gh issue create')) return { exitCode: 0, stdout: 'https://github.com/acme/app/issues/4820\n' }
  return { exitCode: 1 }
}

test('/wrapup lists what is left, and sends the open threads to the New GHI skill once', async ($, on) => {
  const clock = mock.clock(on)
  const w = world(on, busy, ['workflow:create-ghi'])
  await $.session.start({ cwd: 'C:/repo/Worktrees/4740-wrapup', surface: 'desktop' } as never)
  await settle(clock)
  await $.command.run({ command: 'wrapup', args: '' } as never)
  await settle(clock)
  const ui = await $.ui.mount({ plugin: 'band', surface: 'desktop', ...PANE } as never)
  expect(await ui.find({ type: 'Text', text: '1 uncommitted file' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: '1 unpushed commit' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: 'PR #4819 open: band: /wrapup' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: '  hooks/x.ts:7  nit: tidy this' })).toBeDefined()
  await ui.press({ key: 'wrapup-ghi' })
  await settle(clock)
  expect(w.sent).toEqual(['workflow:create-ghi the open review threads on https://github.com/acme/app/pull/4819, as one issue. Refs #4740'])
  expect(w.runs.filter(a => a[0] === 'gh' && a[1] === 'issue')).toEqual([])
  expect(await ui.find({ key: 'wrapup-ghi' })).toBeUndefined()
  await ui.unmount()
})

test('without the New GHI skill the button says so and files nothing', async ($, on) => {
  const clock = mock.clock(on)
  const w = world(on, busy)
  await $.session.start({ cwd: 'C:/repo/Worktrees/4740-wrapup', surface: 'desktop' } as never)
  await settle(clock)
  await $.command.run({ command: 'wrapup', args: '' } as never)
  await settle(clock)
  const ui = await $.ui.mount({ plugin: 'band', surface: 'desktop', ...PANE } as never)
  await ui.press({ key: 'wrapup-ghi' })
  await settle(clock)
  expect(w.toasts.join()).toContain('create-ghi skill is not loaded')
  expect(w.sent).toEqual([])
  expect(w.runs.filter(a => a[0] === 'gh' && a[1] === 'issue')).toEqual([])
  expect(await ui.find({ key: 'wrapup-ghi' })).toBeDefined()
  await ui.unmount()
})

test('a clean branch with no PR is safe to archive', async ($, on) => {
  const clock = mock.clock(on)
  world(on, argv => {
    const s = argv.join(' ')
    if (s.startsWith('git rev-parse --show-toplevel')) return { exitCode: 0, stdout: 'C:/repo\n' }
    if (s.startsWith('git rev-parse --abbrev-ref')) return { exitCode: 0, stdout: 'main\n' }
    if (s.startsWith('git status') || s.startsWith('git log')) return { exitCode: 0, stdout: '' }
    return { exitCode: 1 }
  })
  await $.session.start({ cwd: 'C:/repo', surface: 'desktop' } as never)
  await settle(clock)
  await $.command.run({ command: 'wrapup', args: '' } as never)
  await settle(clock)
  const ui = await $.ui.mount({ plugin: 'band', surface: 'desktop', ...PANE } as never)
  expect(await ui.find({ type: 'Text', text: 'Nothing left behind. Safe to archive.' })).toBeDefined()
  await ui.unmount()
})

test('a GitHub read that fails is named, never shown as clear', async ($, on) => {
  const clock = mock.clock(on)
  world(on, argv => {
    const s = argv.join(' ')
    if (s.startsWith('gh pr view')) return { exitCode: 1, stderr: 'HTTP 502' }
    return busy(argv)
  })
  await $.session.start({ cwd: 'C:/repo/Worktrees/4740-wrapup', surface: 'desktop' } as never)
  await settle(clock)
  await $.command.run({ command: 'wrapup', args: '' } as never)
  await settle(clock)
  const ui = await $.ui.mount({ plugin: 'band', surface: 'desktop', ...PANE } as never)
  expect(await ui.find({ type: 'Text', text: 'Could not read: the PR. Check by hand.' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: 'Nothing left behind. Safe to archive.' })).toBeUndefined()
  await ui.unmount()
})
