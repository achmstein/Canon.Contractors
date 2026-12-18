import { describe, expect, it } from 'vitest'
import ar from '@/locales/ar.json'
import en from '@/locales/en.json'
import { factGroups, factLabel } from './facts'

const at = (obj: unknown, path: string) => path.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], obj)

describe('facts', () => {
  // A fact without its text shows its key on screen ("flow.facts.group.keysReceivedOn").
  it('has a screen title and a label in both languages for every fact', () => {
    for (const fact of factGroups.flat())
      for (const locale of [ar, en]) {
        expect(at(locale, `flow.facts.group.${fact}`), `flow.facts.group.${fact}`).toBeTypeOf('string')
        expect(at(locale, factLabel[fact]), factLabel[fact]).toBeTypeOf('string')
      }
  })
})
