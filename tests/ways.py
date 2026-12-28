"""Follow visible branches before exercising a leaf in a touch test."""
def reveal(page, locator):
    path = locator.evaluate("""node => {
      const box=node.parentElement, path=[];
      if (!node.hasAttribute('data-way-hidden')) return path;
      const trail=box.querySelector(':scope > .way-trail');
      while (node.dataset.within) {
        node=box.querySelector(':scope > [data-way="'+node.dataset.within+'"]');
        path.unshift(node.dataset.way);
      }
      if (trail && !trail.hidden) path.unshift('back');
      return path;
    }""")
    if not path:
        return
    box = locator.locator('..')
    if path[0] == 'back':
        path.pop(0)
        back = box.locator(':scope > .way-trail .way-back')
        while back.is_visible():
            back.tap(timeout=2500)
    for branch in path:
        box.locator(f':scope > [data-way="{branch}"]').tap(timeout=2500)
    assert locator.is_visible()
