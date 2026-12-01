import { describe, expect, it } from 'vitest'
import { mergeForkCatalog } from './fork-catalog-overlay'

describe('mergeForkCatalog', () => {
  it('keeps every upstream sibling at every depth while fork entries win', () => {
    const upstream = Object.freeze({
      auto: Object.freeze({
        toolbar: Object.freeze({ refresh: 'Refresh', collapse: 'Collapse all' }),
        title: 'Explorer'
      }),
      'settings.agents.save': 'Save',
      version: 'Version'
    })
    const fork = {
      auto: { toolbar: { locate: 'Locate active file', refresh: 'Reload' } },
      version: { label: 'Version {{value}}' },
      ngrok: { shareMenu: 'Share publicly' }
    }

    expect(mergeForkCatalog(upstream, fork)).toEqual({
      auto: {
        toolbar: { refresh: 'Reload', collapse: 'Collapse all', locate: 'Locate active file' },
        title: 'Explorer'
      },
      'settings.agents.save': 'Save',
      version: { label: 'Version {{value}}' },
      ngrok: { shareMenu: 'Share publicly' }
    })
  })
})
