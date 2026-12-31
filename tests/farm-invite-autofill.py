"""Use the real Invite form with synthetic contacts and an offline identity service."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 11, 30)
    page.context.set_offline(True)
    page.set_viewport_size(dict(width=340, height=680))
    page.set_default_timeout(5000)
    ev = page.evaluate
    ev("""()=>{
        window.queries=[];window.requests=[];window.outbox=[];
        AncestralNative.inviteContacts=(token,kind,term,action)=>queries.push({token,kind,term,action});
        AncestralNative.sendSms=(...args)=>outbox.push(args);
        window.PorchNative={draft:(...args)=>outbox.push(args), email:(...args)=>outbox.push(args)};
        FarmTogether.transport=async q=>{
            requests.push(q);
            if(q.op==='identity-list')return {code:200,body:{assignments:[]}};
            if(q.op==='identity-assign')return {code:200,body:{role:q.role,host:'jason',group:'home',name:'Mei'}};
            throw Error('Unexpected request '+q.op);
        };
    }""")

    def advance():
        page.clock.run_for(220)
        assert not errors, errors
        assert ev('modal.scrollWidth<=modal.clientWidth+1')

    def tap(selector):
        page.locator(selector).tap()
        advance()

    def query(kind, term, action='search'):
        entry = ev("queries.shift()")
        assert entry and [entry['kind'], entry['term'], entry['action']] == [kind, term, action], entry
        assert not ev('queries.length')
        return entry['token']

    def reply(token, rows=(), status='ok'):
        # Deliver after the tap bubbles through the form, as a native callback does.
        ev("args=>FarmInvites.contactResults(...args)", [token, rows, status])
        advance()

    tap('#farm-telephone')
    tap('[data-app=invite]')
    page.fill('.invite-picker input', 'Mei')
    tap('[aria-label="Invite Mei"]')
    email, phone = page.locator('#invite-email'), page.locator('#invite-phone')
    mail_list, phone_list = '#invite-email-results', '#invite-phone-results'
    assert not ev('queries.length') and not email.input_value() and not phone.input_value()

    # A silent check must leave the permission decision to the inviter.
    tap('#invite-email')
    reply(query('email', 'Mei'), status='permission')
    assert page.inner_text(mail_list) == 'Allow contact suggestions'
    tap(mail_list+' button')
    reply(query('email', 'Mei', 'allow'), [dict(name='Mei Test', value='test@example.org')])
    assert page.is_visible(mail_list) and 'test@example.org' in page.inner_text(mail_list)
    assert not email.input_value()

    # A stale result and a duplicate address must not replace a newer search.
    email.fill('old')
    advance()
    old = query('email', 'old')
    email.fill('hello@ex')
    advance()
    new = query('email', 'hello@ex')
    reply(old, [dict(name='Stale', value='old@example.org')])
    assert page.is_hidden(mail_list)
    reply(new, [dict(name='Mei Test', value='hello@example.org'),
                dict(name='Duplicate', value='HELLO@example.org')], 'limited')
    assert page.locator(mail_list+' button').count() == 1
    tap(mail_list+' button')
    assert email.input_value() == 'hello@example.org' and page.is_hidden(mail_list)
    assert not phone.input_value()

    # Typed phone fragments accept local punctuation. The original contact name
    # stays local, while only the selected, normalized values reach Save.
    phone.fill('(202) 555')
    advance()
    reply(query('phone', '(202) 555'), [dict(name='Mei Test', value='(202) 555-0118'),
                                        dict(name='Same number', value='+12025550118')])
    assert page.locator(phone_list+' button').count() == 1
    tap(phone_list+' button')
    assert phone.input_value() == '(202) 555-0118' and page.is_hidden(phone_list)
    assert email.input_value() == 'hello@example.org'
    assert ev("requests.every(q=>q.op==='identity-list')&&!outbox.length")
    tap('[data-choice=keys-prepare]')
    assert 'Saved' in page.inner_text('.invite-state')
    [save] = ev("requests.filter(q=>q.op==='identity-assign')")
    assert (save['role'], save['email'], save['phone']) == ('mei', 'hello@example.org', '+12025550118')
    assert ev("!JSON.stringify(requests).includes('Mei Test')&&!outbox.length")

    # Denial leaves typing available. The single-value OS picker may still
    # supply a replacement, and cancellation must leave the existing text intact.
    tap('[data-choice=identity-edit]')
    email.fill('manual@example.org')
    advance()
    reply(query('email', 'manual@example.org'), status='denied')
    assert 'Contacts are off' in page.inner_text(mail_list)
    tap('[data-pick=email]')
    reply(query('email', '', 'pick'), status='cancel')
    assert email.input_value() == 'manual@example.org'
    tap('[data-pick=email]')
    reply(query('email', '', 'pick'), [dict(name='Selected', value='picked@example.org')])
    assert email.input_value() == 'picked@example.org'
    assert ev("requests.filter(q=>q.op==='identity-assign').length===1&&!outbox.length")
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS Invite contact permission, email and phone suggestions, stale replies, save and picker fallback')
