import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseSync } from '@slidev/parser'

const file = new URL('../slides-v2.md', import.meta.url)
const { slides } = parseSync(readFileSync(file, 'utf8'), 'slides-v2.md')
test('道順を先に示し4枚の連続説明を番号付きの本編に配置する', async () => {
  const main = slides.filter(s => !s.frontmatter.appendix)
  const appendix = slides.filter(s => s.frontmatter.appendix)
  assert.equal(main[0].frontmatter.scene, 'title')
  const roadmapIndex = main.findIndex(s => s.frontmatter.scene === 'roadmap')
  assert.ok(roadmapIndex > 0)
  const grouped = main.filter(s => s.frontmatter.sequence)
  assert.deepEqual(grouped.map(s => s.frontmatter.sequence), ['build', 'binding', 'updates', 'structure'])
  assert.deepEqual(grouped.map(s => s.frontmatter.step), [1, 1, 2, 2])
  const { sequences } = await import('../components/sequence-lessons.mjs')
  for (const s of grouped) {
    assert.ok(main.indexOf(s) > roadmapIndex)
    assert.equal(s.frontmatter.clicks, sequences[s.frontmatter.sequence].frames.length - 1)
  }
  for (const s of main.filter(s => s.frontmatter.step > 0)) assert.ok(s.frontmatter.title.startsWith(s.frontmatter.step + ' '))
  const detail = appendix.map(s => s.frontmatter.lesson).filter(Boolean)
  for (const key of ['react', 'create', 'tree', 'picker', 'initial', 'value', 'text', 'options', 'orphan', 'add', 'reorder', 'button', 'action', 'theme', 'unknown']) assert.ok(detail.includes(key), key)
  assert.ok(main.length < 25)
  assert.ok(slides.slice(main.length).every(s => s.frontmatter.appendix))
})
test('主題とキーメッセージと補足を分ける', () => {
  for (const s of slides) {
    assert.ok(s.frontmatter.title)
    assert.ok(s.frontmatter.message)
    assert.ok(s.frontmatter.caption)
    assert.notEqual(s.frontmatter.title, s.frontmatter.message)
    assert.doesNotMatch(s.frontmatter.title, /[、。.,!?！？「」]/u)
    assert.match(s.frontmatter.source, /^https:\/\//)
    assert.ok(s.note?.trim())
  }
})
