"""Review the Admin questions on a phone. Capture email drafts without sending mail."""
from pathlib import Path
import json, os, runpy
from playwright.sync_api import sync_playwright

household = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))['household']


def run(browser):
    p, errors = household(browser, 10, 0)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    ev = p.evaluate
    tile = p.locator('[data-app=admin]')
    email = p.locator('#aq-email')
    note = p.locator('#aq-note')
    question = p.locator('#aq-question')
    first = p.locator('[data-aq-option="0"]')
    second = p.locator('[data-aq-option="1"]')

    def phone(allowed=True):
        assert bool(ev('FarmReview.allowed()')) == allowed
        ev("FarmLife.open('phone')")
        assert bool(tile.count()) == allowed
        if allowed:
            tile.first.tap()
            assert p.locator('#aq').is_visible(), errors

    def check(n, total=50):
        text = p.inner_text('#aq-count')
        assert text.startswith(f'{n} answered') and f'{total-n} remaining' in text, text
        assert email.is_enabled() == (n > 0)
        assert ev("modal.scrollWidth<=modal.clientWidth+1")
        assert not errors, errors

    def jump(index):
        p.tap('#aq-list')
        assert p.locator('[data-aq-index]').count() == 50
        p.tap(f'[data-aq-index="{index}"]')

    def answer(count):
        # Use the same click handlers as a tap without scrolling 50 times.
        for _ in range(count):
            first.evaluate('button=>button.click()')

    def switch(seat, role):
        ev("""([seat,role])=>{
          closeModal();
          FarmFamilyKeys.seat=()=>seat;
          FarmGame.refresh({profile:role==='jason'?state.profile:state.members.find(m=>m.id===role)});
        }""", [seat, role])
        p.clock.run_for(200)
        assert ev('FarmLife.role') == role

    # A device can already have round one, including typed notes on skipped questions.
    old_key = 'ancestral.admin-questions.v1.jason'
    legacy = ev("""key=>{
      const answers=Object.fromEntries(FarmAdminPreviousQuestions.slice(0,36).map(
        (row,i)=>[row.id,{choice:1,note:'Past note '+i}]));
      answers[FarmAdminPreviousQuestions[36].id]={note:'Private skipped note'};
      const raw=JSON.stringify({answers,extra:[]});
      localStorage.setItem(key,raw);
      return raw;
    }""",old_key)
    assert ev("""()=>{
      const current=FarmAdminQuestions, past=FarmAdminPreviousQuestions;
      return current.length===50&&new Set([...current,...past].map(q=>q.id)).size===100&&
        current.every(q=>q.why&&q.grug&&q.grug!==q.q&&q.q.endsWith('?')&&q.grug.endsWith('?')&&
          q.options.length>=2&&new Set(q.options).size===q.options.length);
    }""")
    phone()
    check(0)
    original = question.inner_text()
    assert p.is_checked('#aq-grug') and original == ev('FarmAdminQuestions[0].grug')
    assert p.inner_text('.aq-why') == ev('FarmAdminQuestions[0].why')
    note.fill('In progress')
    choices = p.locator('[data-aq-option]').all_inner_texts()
    p.tap('#aq-grug')
    assert question.inner_text() == ev('FarmAdminQuestions[0].q')
    assert note.input_value() == 'In progress'
    assert p.locator('[data-aq-option]').all_inner_texts() == choices
    p.tap('#aq-list')
    assert p.locator('.aq-prompt').all_inner_texts() == ev('FarmAdminQuestions.map(q=>q.q)')
    p.tap('#aq-grug')
    assert p.locator('.aq-prompt').all_inner_texts() == ev('FarmAdminQuestions.map(q=>q.grug)')
    p.tap('#aq-past')
    assert p.locator('.aq-past').count() == 36
    assert p.locator('.aq-past b').first.inner_text() == ev('FarmAdminPreviousQuestions[0].options[1]')
    assert 'Past note 0' in p.inner_text('#aq') and 'Private skipped note' not in p.inner_text('#aq')
    ev('window.handleBack()')
    p.tap('[data-aq-index="0"]')
    note.fill('')
    prediction, choice = (button.locator('.aq-label').inner_text() for button in (first, second))
    assert original and prediction and choice and prediction != choice
    p.tap('#aq-skip')
    following = question.inner_text()
    assert following != original
    check(0)
    p.tap('#aq-prev')
    assert question.inner_text() == original
    first.tap()
    assert question.inner_text() == following
    check(1)
    jump(0)
    second.tap()
    check(1)
    jump(0)
    assert second.get_attribute('aria-pressed') == 'true'
    p.tap('#aq-clear')
    check(0)
    assert not p.locator('[data-aq-option][aria-pressed=true]').count()
    comment = 'Keep <b>both</b> paths & show the way.'
    note.fill(comment)
    second.tap()
    check(1)
    ev('window.handleBack()')
    assert not p.locator('#aq').is_visible() and tile.first.is_visible()
    tile.first.tap()
    check(1)
    assert question.inner_text() == following
    answer(31)
    check(32)

    p.reload(wait_until='domcontentloaded', timeout=30000)
    p.clock.run_for(250)
    ev("""() => {
      window.drafts=[];
      FarmEmail.compose=({subject,body})=>{drafts.push({subject,body})};
    }""")
    p.set_viewport_size({'width': 320, 'height': 568})
    phone()
    check(32)
    unanswered = question.inner_text()
    jump(0)
    assert question.inner_text() == original
    assert note.input_value() == comment
    email.tap()
    draft, = ev('drafts')
    assert draft['subject']
    body = draft['body']
    assert 'Past note' not in body and '[what-alert]' not in body and 'Private skipped note' not in body
    assert ev('key=>localStorage.getItem(key)', old_key) == legacy
    for part in ('32 answered', '18 remaining', original, 'Prediction (1): '+prediction,
                 'Answer 2: '+choice, comment):
        assert part in body, (part, body[:800])
    assert body.count('Prediction (1): ') == 32 and unanswered not in body
    check(32)

    # Switching the character leaves the approved seat's answers alone.
    switch('jason', 'mei')
    phone()
    check(32)
    switch('mei', 'mei')
    phone()
    check(0)
    assert note.input_value() == ''
    p.tap('#aq-list')
    assert not p.locator('#aq-past').count()
    ev('window.handleBack()')
    first.tap()
    check(1)
    switch('ramya', 'ramya')
    phone()
    check(0)
    switch('jason', 'jason')
    phone()
    check(32)
    jump(32)
    answer(18)
    check(50)
    jump(0)
    assert note.input_value() == comment
    assert ev('drafts.length') == 1

    # A pasted question is plain text. A second paste cannot overwrite its ID.
    extra = dict(id='example', area='Test', q='Open <img id="test-injection" src=x onerror="window.injected=true">?',
                 options=['A', '<b id="test-option">B</b>'])
    p.tap('#aq-list')
    p.tap('#aq-add')
    p.fill('#aq-json', json.dumps([extra]))
    p.tap('#aq-import')
    check(50, 51)
    assert question.inner_text() == extra['q']
    assert second.locator('.aq-label').inner_text() == extra['options'][1]
    assert not p.locator('#test-injection, #test-option').count() and not ev('window.injected')
    p.tap('#aq-list')
    p.tap('#aq-add')
    p.fill('#aq-json', json.dumps([dict(extra, q='Replace the question?')]))
    p.tap('#aq-import')
    assert p.locator('#aq-json').is_visible()
    assert p.inner_text('#aq .aq-error')
    ev("closeModal()")
    phone()
    check(50, 51)
    assert question.inner_text() == extra['q']

    switch('jason', 'luna')
    phone(False)
    switch('luna', 'jason')
    phone(False)
    switch('jason', 'jason')
    ev("FarmTogether.playOnly=()=>true")
    phone(False)
    ev("closeModal(); FarmTogether.playOnly=()=>false; FarmJoin.current=()=>({role:'jason', paused:true})")
    phone(False)
    ev("closeModal(); FarmJoin.current=()=>null; FarmDay.visit()")
    assert ev('FarmLife.visiting')
    phone(False)
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS Admin access, progress by seat, navigation, edits, reload, partial email draft and import')
