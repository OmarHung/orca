import { describe, expect, it } from 'vitest'
import { mapLineBetweenTexts } from './diff-cursor-position'

describe('mapLineBetweenTexts', () => {
  it('keeps shared lines on their text and puts changed lines between their neighbours', () => {
    // X,Y inserted on top; c → C1..C3; e,f deleted; Z appended.
    const from = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].join('\n')
    const to = ['X', 'Y', 'a', 'b', 'C1', 'C2', 'C3', 'd', 'g', 'h', 'Z'].join('\n')

    const mapped = from.split('\n').map((_, index) => mapLineBetweenTexts(from, to, index + 1))

    expect(mapped).toEqual([3, 4, 5, 8, 9, 9, 9, 10])
  })
})
