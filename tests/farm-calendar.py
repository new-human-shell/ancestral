"""Both readings of the same game clock advance at New Year."""
import os
import runpy
from datetime import datetime, timezone
from pathlib import Path

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 23, 59, day=31)
    page.context.set_offline(True)
    era = page.locator('#farm-era')
    assert era.inner_text() == '0x09 P.A.'
    # The fixture starts just after 23:59:02. Leave the game open over midnight.
    page.clock.fast_forward(56000)
    assert era.inner_text() == '0x09 P.A.'
    page.clock.run_for(4000)
    assert era.inner_text() == '0x0A P.A.'
    era.tap()
    assert era.inner_text().splitlines() == ['2027', '(old calendar)']
    page.clock.set_system_time(datetime(2027, 12, 31, 23, 59, 58, tzinfo=timezone.utc))
    page.clock.run_for(4000)
    assert era.inner_text().splitlines() == ['2028', '(old calendar)']
    era.tap()
    assert era.inner_text() == '0x0B P.A.'

    for date, label in [('2017-08-20', '0x01 B.A.'), ('2017-08-21', '0x00 P.A.'),
                        ('2018-01-01', '0x01 P.A.'), ('2027-08-21', '0x0A P.A.'),
                        ('2032-12-31', '0x0F P.A.'), ('2033-01-01', '0x10 P.A.')]:
        farm['preview_date'](page, date)
        assert era.inner_text() == label, (date, era.inner_text())
    assert not errors, errors
    page.close()
    print('PASS New Year, calendar toggle, eclipse and hexadecimal rollover')


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
