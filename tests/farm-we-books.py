"""Read all four desk copies offline. Record intended destinations without opening a shop."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))
links = {
    "genesis": ["B0HNQ23QKT", "B0HNTRXTLP", "B0HNR3B4MB"],
    "samuel": ["https://ld0.org/order?book=samuel"],
    "math": ["0465053734"],
    "sudocode": ["B0HVR5ZZS4", "B0HVQT2XPZ"]
}


def read(browser):
    p, errors = farm["household"](browser, 16, 0, day=28)
    p.context.set_offline(True)
    p.set_default_timeout(3000)
    ev = p.evaluate
    ev("()=>{window.links=[]; window.FarmWeExternal=url=>links.push(url)}")
    expected = []

    def tap(id):
        button = p.locator(f'[data-leaf="{id}"]')
        button.tap()
        p.clock.run_for(55)
        assert not errors, (id, errors)
        assert ev("modal.scrollWidth<=modal.clientWidth+1")

    def book(name):
        ev("name=>FarmWeBooks.open(name)", name)
        p.clock.run_for(50)
        if name in ('genesis','samuel'):
            p.locator('[data-read=desk]').tap()
            p.clock.run_for(80)
            p.locator('[data-choice=book-pictures]').tap()
            p.clock.run_for(60)
        assert ev("modal.dataset.kind==='we-reader'")

    for key, urls in links.items():
        p.set_viewport_size({"width": 320, "height": 568} if key in ("samuel", "genesis")
                            else {"width": 390, "height": 844})
        book(key)
        leaves = set()
        for turn in range(4 if key == "genesis" else 2):
            if turn:
                tap("next")
                # A physical bookmark survives closing and reopening the book.
                ev("closeModal()")
                book(key)
            ids = p.locator(".we-paper").evaluate_all("el=>el.map(b=>b.dataset.leaf)")
            assert len(ids) == 2 and not leaves.intersection(ids), (key, ids)
            leaves.update(ids)
            tap(ids[0])
            for i, leaf in enumerate(ids):
                if i:
                    tap(leaf)
                if key in ("genesis", "sudocode"):
                    scan = p.locator(".we-scroll img")
                    assert scan.evaluate("async img=>{await img.decode();return img.naturalWidth}") > 500
                    assert scan.get_attribute("src") == "art/we-" + leaf + ".png"
                    tap("size")
                    assert ev("document.querySelector('.we-scroll').scrollWidth<=modal.clientWidth")
                    tap("size")
                else:
                    tap("try")
                    assert p.locator(".we-note [role=status]").inner_text().strip(), leaf
                    tap("try")
                    assert not p.locator(".we-note [role=status]").inner_text().strip()
            tap("back")
            assert p.locator('[data-leaf="'+ids[1]+'"]').count()
            tap("back")
        tap("shop")
        assert p.locator(".we-volume img").evaluate("async img=>{await img.decode();return img.naturalWidth}") > 100
        assert ev("window.links") == expected
        for i, url in enumerate(urls):
            tap(f"go{i}")
            expected.append(url if url.startswith("https:") else "https://www.amazon.com/dp/" + url)
            assert ev("window.links") == expected
        tap("back")
        tap("activity")
        assert ev("modal.dataset.kind==='farm-books'")
        ev("closeModal()")
    ev("FarmWeBooks.open('genesis',2)")
    tap("terror")
    assert "dark terror" in p.locator(".we-ink h3").inner_text()
    assert not errors, errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None)
        read(b)
        b.close()
    print("Four books, twelve plates, eight illustrated leaves and seven external editions passed")
