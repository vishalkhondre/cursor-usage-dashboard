import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { App } from './App'
import raw from './data/sample-usage.json'
import type { Dataset } from './usage'

const count = (html: string, needle: string) => html.split(needle).length - 1

describe('App', () => {
  it('shows the active users tile for the bundled dataset', () => {
    const html = renderToString(<App dataset={raw as Dataset} />)
    expect(count(html, '<h1')).toBe(1)
    expect(html).toMatch(/<h1[^>]*>Cursor usage dashboard<\/h1>/)
    for (const text of ['Sample data', 'Active users', '>10<', 'users', '1 Nov 2026 – 30 Nov 2026']) {
      expect(html).toContain(text)
    }
    expect(count(html, '<section')).toBe(1)
    for (const tag of ['<a ', '<button', '<input', '<select', '<textarea', '<table', '<canvas', '<svg']) {
      expect(html).not.toContain(tag)
    }
  })

  it('shows only a message when there are no records', () => {
    const html = renderToString(<App dataset={{ people: [], records: [] }} />)
    expect(html).toContain('No usage data to show.')
    expect(html).toContain('Sample data')
    expect(html).not.toContain('0 users')
    expect(html).not.toContain('>0<')
    expect(html).not.toMatch(/\d{4}/)
  })
})
