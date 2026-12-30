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


def journey(page,destination):
    """Use the phone Terminal in a fixture where the cable puzzle is complete."""
    page.evaluate("if(modal.open)closeModal();FarmLife.set('phoneRooted',true);FarmLife.open('phone')")
    page.locator('[data-shortcut=shell]').tap()
    for command in ('su','time travel '+destination):
        page.locator('#tty-input').fill(command)
        page.keyboard.press('Enter')
        page.clock.run_for(100)
    assert not page.locator('#tty-input').count(),page.locator('.tty-log').inner_text()


def desk_drawer(page, walk):
    """The story apps are in the desk drawer at home, via the farm clock."""
    if page.evaluate("FarmGame.inspect().scene==='outside'"):
        walk(page,'door','home','rabbit')
    assert page.evaluate('FarmDevices.atHome()')
    page.locator('#farm-clock').tap()
    page.clock.run_for(90)
    drawer=page.locator('#life-drawer')
    reveal(page,drawer)
    drawer.tap()
    page.clock.run_for(100)


def follow_home_note(page):
    """A return from a different year or preview requires the Terminal."""
    assert 'time travel home' in page.locator('#modal').inner_text()
    journey(page,'home')
