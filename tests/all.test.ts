// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getSite } from '../src/inject/routing'
import { isSensitive } from '../src/shared/utils/sensitive'
import { xpathLiteral } from '../src/shared/utils/xpath'
import queue from '../src/shared/utils/fieldFillerQueue'
import { parseBackup } from '../src/popup/app/backup'

let disk: any
let listener: any
const copy = (v: any) => (v === undefined ? v : JSON.parse(JSON.stringify(v)))
vi.stubGlobal('chrome', {
  runtime: { id: 'me', onMessage: { addListener: (f: any) => (listener = f) } },
  storage: {
    local: {
      get: async (k?: string) => copy(k ? { [k]: disk[k] } : disk),
      set: async (o: any) => void Object.assign(disk, copy(o)),
    },
  },
})

const path = (fieldName: string) => ({ section: '', fieldType: 'BooleanRadio', fieldName })
let handlers: typeof import('../src/background/handlers').handlers

beforeEach(async () => {
  disk = {}
  vi.resetModules()
  handlers = (await import('../src/background/handlers')).handlers
})

describe('answer store', () => {
  const add = (q: string, a = 'Yes') => handlers.addAnswer({ path: path(q), answer: a })
  const get = async (q: string) => (await handlers.getAnswer(path(q))) as any[]

  it('keeps every answer under concurrent writes', async () => {
    await Promise.all(Array.from({ length: 20 }, (_, i) => add('q' + i)))
    expect(disk.answers1010.store).toHaveLength(20)
  })
  it('labels a similar question as not exact', async () => {
    await add('Are you authorized to work in the US?')
    const found = await get('Will you require sponsorship to work in the US?')
    expect(found.filter((a) => a.matchType === 'exact')).toHaveLength(0)
  })
  it('keeps id 0 on update', async () => {
    const saved: any = await add('A')
    await handlers.updateAnswer({ ...saved, answer: 'No' })
    expect(await get('A')).toMatchObject([{ id: 0, answer: 'No' }])
  })
  it('deletes one of several answers cleanly', async () => {
    const first: any = await add('A', '1')
    await add('A', '2')
    await handlers.deleteAnswer(first.id)
    expect((await get('A')).map((a) => a.answer)).toEqual(['2'])
  })
  it('does not duplicate identical answers', async () => {
    await add('A')
    await add('A')
    expect(await get('A')).toHaveLength(1)
  })
  it('keeps migrated answers after a later save', async () => {
    disk.answers106 = { 'page::BooleanRadio:old': 'x' }
    await add('new')
    expect((await get('old')).map((a) => a.answer)).toEqual(['x'])
    expect(disk.answers1010.store).toHaveLength(2)
  })
  it('rejects bad input', async () => {
    await expect(handlers.addAnswer({} as any)).rejects.toThrow()
    await expect(handlers.deleteAnswer('0' as any)).rejects.toThrow()
  })
  it('ignores other senders and unknown methods', async () => {
    await import('../src/background/background')
    expect(listener({ method: 'getAnswer' }, { id: 'other' }, () => {})).toBeUndefined()
    expect(listener({ method: 'toString' }, { id: 'me' }, () => {})).toBeUndefined()
  })
  it('round-trips a backup and rejects junk', async () => {
    await add('A')
    expect(parseBackup(JSON.stringify(disk))).toEqual({ answers1010: disk.answers1010 })
    expect(() => parseBackup('{"a":1}')).toThrow()
  })
})

describe('helpers', () => {
  it('routes hosts', () => {
    expect(getSite('acme.wd5.myworkdayjobs.com')).toBe('workday')
    expect(getSite('job-boards.eu.greenhouse.io')).toBe('greenhouseReact')
    expect(getSite('boards.greenhouse.io')).toBe('greenhouse')
    expect(getSite('app.greenhouse.io')).toBeUndefined()
    expect(getSite('evilmyworkdayjobs.com')).toBeUndefined()
  })
  it('flags sensitive questions', () => {
    for (const q of ['Will you require sponsorship?', 'Gender', 'Disability status', 'Expected salary', ''])
      expect(isSensitive(q)).toBe(true)
    expect(isSensitive('First Name')).toBe(false)
  })
  it.each(["plain", "i don't wish", 'say "hi"', `both ' and "`])('quotes %s for XPath', (v) => {
    const got = document.evaluate(xpathLiteral(v), document, null, XPathResult.STRING_TYPE, null)
    expect(got.stringValue).toBe(v)
  })
  it('resolves a failing queued task', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await queue.enqueue(async () => { throw new Error('boom') })
  })
})
