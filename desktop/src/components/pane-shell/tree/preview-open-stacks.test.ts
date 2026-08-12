import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Opening a file preview (preview-tile:*) must STACK into the existing right
// rail tab strip, not dock its own split zone beside main. This exercises the
// real adoption path (`adoptContributedPanes` via `watchContributedPanes`)
// exactly as a file open does: register a preview pane with
// `dock: { pane: 'workspace', pos: 'right' }`, `placement: 'main'`, and assert
// the second preview lands in the SAME group as the first (one tab strip).

describe('opening file previews stacks them as tabs in one right rail', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.resetModules()
  })

  afterEach(() => {
    vi.resetModules()
  })

  async function setup() {
    const tree = await import('@/components/pane-shell/tree/store')
    const model = await import('@/components/pane-shell/tree/model')
    const { registry } = await import('@/contrib/registry')

    registry.register({
      id: 'workspace',
      area: 'panes',
      title: 'chat',
      data: { placement: 'main' },
      render: () => null
    })

    tree.declareDefaultTree(model.group(['workspace'], { id: 'grp-main' }))

    return { model, registry, tree }
  }

  it('stacks a second preview into the first preview\'s group', async () => {
    const { model, registry, tree } = await setup()

    registry.register({
      id: 'preview-tile:a',
      area: 'panes',
      title: 'a.ts',
      data: { placement: 'main', dock: { pane: 'workspace', pos: 'right' } },
      render: () => null
    })
    registry.register({
      id: 'preview-tile:b',
      area: 'panes',
      title: 'b.ts',
      data: { placement: 'main', dock: { pane: 'workspace', pos: 'right' } },
      render: () => null
    })

    tree.watchContributedPanes()

    const layout = tree.$layoutTree.get()!
    const ids = model.allPaneIds(layout)

    expect(ids).toContain('preview-tile:a')
    expect(ids).toContain('preview-tile:b')

    // Both previews must share ONE group (the right rail tab strip), not each
    // own split zone.
    const groupA = model.findGroupOfPane(layout, 'preview-tile:a')!
    const groupB = model.findGroupOfPane(layout, 'preview-tile:b')!
    expect(groupA.id).toBe(groupB.id)
  })

  it('stacks a third preview into the same group too', async () => {
    const { model, registry, tree } = await setup()

    registry.register({
      id: 'preview-tile:a',
      area: 'panes',
      title: 'a.ts',
      data: { placement: 'main', dock: { pane: 'workspace', pos: 'right' } },
      render: () => null
    })
    registry.register({
      id: 'preview-tile:b',
      area: 'panes',
      title: 'b.ts',
      data: { placement: 'main', dock: { pane: 'workspace', pos: 'right' } },
      render: () => null
    })
    registry.register({
      id: 'preview-tile:c',
      area: 'panes',
      title: 'c.ts',
      data: { placement: 'main', dock: { pane: 'workspace', pos: 'right' } },
      render: () => null
    })

    tree.watchContributedPanes()

    const layout = tree.$layoutTree.get()!
    const groupA = model.findGroupOfPane(layout, 'preview-tile:a')!
    const groupC = model.findGroupOfPane(layout, 'preview-tile:c')!
    expect(groupA.id).toBe(groupC.id)
  })

  it('still docks a non-preview pane into its own zone', async () => {
    const { model, registry, tree } = await setup()

    registry.register({
      id: 'preview-tile:a',
      area: 'panes',
      title: 'a.ts',
      data: { placement: 'main', dock: { pane: 'workspace', pos: 'right' } },
      render: () => null
    })
    registry.register({
      id: 'files',
      area: 'panes',
      title: 'Files',
      data: { placement: 'right' },
      render: () => null
    })

    tree.watchContributedPanes()

    const layout = tree.$layoutTree.get()!
    const groupA = model.findGroupOfPane(layout, 'preview-tile:a')!
    const groupFiles = model.findGroupOfPane(layout, 'files')!
    // Non-preview panes keep the normal adoption behavior (their own zone).
    expect(groupFiles.id).not.toBe(groupA.id)
  })
})
