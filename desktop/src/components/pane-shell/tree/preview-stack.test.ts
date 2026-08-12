import { beforeEach, describe, expect, it } from 'vitest'

import { allPaneIds, findGroup, group, split } from './model'
import { $layoutTree, moveTreePanes } from './store'

// Previews must ALWAYS stack into the target zone's tab strip — never split
// into their own zone, no matter where the user drags them.
describe('moveTreePanes: previews always stack', () => {
  beforeEach(() => {
    $layoutTree.set(null)
  })

  it('a preview dragged to an EDGE joins the target strip instead of splitting', () => {
    $layoutTree.set(
      split('row', [
        group(['a', 'b'], { active: 'a', id: 'left' }),
        group(['preview-tile:1'], { active: 'preview-tile:1', id: 'right' })
      ])
    )

    // Simulate dropping the preview on the left zone's right edge — an edge
    // drop would normally split the left zone open.
    moveTreePanes(['preview-tile:1'], { groupId: 'left', pos: 'right', before: null }, 'preview-tile:1')

    const next = $layoutTree.get()!
    // The preview stacks INSIDE the left zone — no new split zone appears.
    expect(findGroup(next, 'left')).toMatchObject({ panes: ['a', 'b', 'preview-tile:1'] })
    // The source zone dissolves (its only pane moved away).
    expect(allPaneIds(next).sort()).toEqual(['a', 'b', 'preview-tile:1'].sort())
  })

  it('a preview dragged to the CENTER of a zone stacks there', () => {
    $layoutTree.set(
      split('row', [
        group(['a', 'b'], { active: 'a', id: 'left' }),
        group(['preview-tile:1'], { active: 'preview-tile:1', id: 'right' })
      ])
    )

    moveTreePanes(['preview-tile:1'], { groupId: 'left', pos: 'center', before: null }, 'preview-tile:1')

    const next = $layoutTree.get()!
    expect(findGroup(next, 'left')).toMatchObject({ panes: ['a', 'b', 'preview-tile:1'] })
  })
})

describe('moveTreePanes: non-preview panes still split', () => {
  beforeEach(() => {
    $layoutTree.set(null)
  })

  it('a regular pane dragged to an EDGE still opens a split zone (unchanged)', () => {
    $layoutTree.set(
      split('row', [
        group(['a', 'b'], { active: 'a', id: 'left' }),
        group(['x'], { active: 'x', id: 'right' })
      ])
    )

    moveTreePanes(['x'], { groupId: 'left', pos: 'right', before: null }, 'x')

    const next = $layoutTree.get()!
    // 'x' lands beside 'left' as its own split — the normal behavior.
    expect(allPaneIds(next)).toContain('x')
    expect(findGroup(next, 'left')).toMatchObject({ panes: ['a', 'b'] })
  })
})
