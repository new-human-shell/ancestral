"""Offline Stripe handoff policy and bridge envelope. No browser launch intents,
payments, network requests, or live credentials. Runs the Swift guard on macOS.
"""
import os
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MAIN = ROOT / 'app/src/main'
IOS = ROOT / 'ios/Ancestral'
BASE = 'https://checkout.stripe.com/c/pay/'
GOOD = [BASE + 'cs_test_mock', BASE + 'cs_test_1234?locale=en#fid_aAb%3D%2F+ABC']
BAD = [
    BASE, BASE.replace('https:', 'http:') + 'cs_test_mock',
    BASE.replace('https:', 'javascript:') + 'x',
    BASE.replace('.com/', '.com.invalid/') + 'x',
    BASE.replace('.com/', '.com./') + 'x',
    BASE.replace('.com/', '.com:443/') + 'x',
    BASE.replace('.com/', '.com:8443/') + 'x',
    BASE.replace('.com/', '.com@host.invalid/') + 'x',
    BASE.replace('//', '//user@') + 'x',
    BASE.replace('stripe.com', 'stripe%2ecom') + 'x',
    BASE.replace('pay/', 'payments/') + 'x',
    BASE + '../elsewhere', BASE + 'foo/bar', BASE + 'a%2Fb',
    BASE + 'a\\b', BASE + 'x\t', BASE + 'a#b c', BASE + 'x' * 8200,
]


def check_validators():
    java = (MAIN / 'java/org/rootenterprise/ancestral/PorchNative.java').read_text()
    swift = (IOS / 'HomesteadViewController.swift').read_text()
    # Run the actual pure URL guards without requiring Android or UIKit.
    with tempfile.TemporaryDirectory() as d:
        path = Path(d) / 'Guard.java'
        guard = re.search(r'    static boolean checkoutURL\(.*?\n    }', java, re.S)[0]
        path.write_text('import java.net.*; class Guard {\n' + guard + '''
            public static void main(String[] args) {
                if (checkoutURL(null)) throw new AssertionError();
                int count = Integer.parseInt(args[0]);
                for (int i=1; i<args.length; ++i)
                    if (checkoutURL(args[i]) != (i<=count)) throw new AssertionError(i);
            }
        }''')
        subprocess.run(['java', str(path), str(len(GOOD)), *GOOD, *BAD], check=True)
        if shutil.which('swift'):
            path = Path(d) / 'Guard.swift'
            guard = re.search(r'    static func checkoutURL\(.*?\n    }', swift, re.S)[0]
            path.write_text('import Foundation\nstruct Guard {\n' + guard + '''
            }
            let count = Int(CommandLine.arguments[1])!
            for (index, url) in CommandLine.arguments.dropFirst(2).enumerated() {
                precondition((Guard.checkoutURL(url)?.absoluteString == url) == (index < count))
            }''')
            subprocess.run(['swift', str(path), str(len(GOOD)), *GOOD, *BAD], check=True)
        else:
            print('SKIP Swift guard execution. The Swift toolchain is not installed.')


def bridge(browser, ios):
    p = browser.new_page()
    p.context.set_offline(True)
    p.evaluate("""()=>{
      window.FarmPage={};
      window.packets=[];
      window.fakeBridge=(op,args)=>{
        packets.push({op,args});
        if(op==='porchRequest')queueMicrotask(()=>window.porchResult(args[0],200,{active:false}));
      };
    }""")
    if ios:
        p.evaluate("""window.webkit={messageHandlers:{homestead:{postMessage:m=>fakeBridge(m.op,m.args)}}}""")
        p.add_script_tag(path=str(IOS / 'Bridge.js'))
        p.evaluate('url=>PorchNative.checkout(url)', GOOD[1])
        assert p.evaluate('packets.pop()') == {'op': 'porchCheckout', 'args': [GOOD[1]]}
    else:
        p.evaluate("window.PorchNative={request:(...args)=>fakeBridge('porchRequest',args)}")
    p.add_script_tag(path=str(MAIN / 'assets/farm-together.js'))
    packet = dict(id='0' * 32, key='1' * 64, op='air-status', air=True)
    result = p.evaluate('data=>FarmTogether.transport(data)', packet)
    assert result == {'code': 200, 'body': {'active': False}}
    assert p.evaluate('packets.length') == 1
    req = p.evaluate('packets[0]')
    assert req['op'] == 'porchRequest' and re.fullmatch('[a-f0-9]{16}', req['args'][0])
    assert len(req['args'][1].encode()) <= 6144
    assert p.evaluate('JSON.parse(packets[0].args[1])') == packet
    p.context.close()


if __name__ == '__main__':
    check_validators()
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'))
        bridge(b, True)
        bridge(b, False)
        b.close()
    print('PASS checkout URL allowlist, iOS shim and both offline air-status transport envelopes.')
