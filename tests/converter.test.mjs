import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { convertToTraditional } from '../src/utils/converter.js'

describe('epub-tools OpenCC converter', () => {
  it('excludes ambiguous 的士 -> 計程車 in twp mode while keeping 出租车 -> 計程車', async () => {
    assert.equal(await convertToTraditional('一群的士兵'), '一群的士兵')
    assert.equal(
      await convertToTraditional('那些包围的士兵离他非常近', 'twp'),
      '那些包圍的士兵離他非常近'
    )
    assert.equal(
      await convertToTraditional('的士林 的士气 的士官 摩托车的士', 'twp'),
      '的士林 的士氣 的士官 摩托車的士'
    )
    assert.equal(
      await convertToTraditional('坐出租车去见软件工程师', 'twp'),
      '坐計程車去見軟體工程師'
    )
  })

  it('supports pure-character tw (s2tw) mode without rewriting phrases', async () => {
    assert.equal(
      await convertToTraditional('坐出租车去见软件工程师，一群的士兵', 'tw'),
      '坐出租車去見軟件工程師，一群的士兵'
    )
  })

  it('handles empty input, default mode, and unknown mode fallback safely', async () => {
    assert.equal(await convertToTraditional(''), '')
    assert.equal(await convertToTraditional('', 'tw'), '')
    assert.equal(await convertToTraditional('软件'), '軟體')
    assert.equal(await convertToTraditional('软件和一群的士兵', 'unknown'), '軟體和一群的士兵')
  })
})
