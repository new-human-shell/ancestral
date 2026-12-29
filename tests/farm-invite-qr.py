"""Decode the offline canvas at phone size with an independent reader (libzbar)."""
from ctypes import CDLL, c_char_p, c_void_p
from ctypes.util import find_library
from io import BytesIO
import os
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

ASSETS = Path(__file__).resolve().parents[1] / 'app/src/main/assets'
z = CDLL(find_library('zbar') or 'libzbar.so.0')
z.zbar_image_scanner_create.restype = c_void_p
z.zbar_image_create.restype = c_void_p
z.zbar_image_first_symbol.restype = c_void_p
z.zbar_symbol_get_data.restype = c_char_p


def decode(png):
    image = Image.open(BytesIO(png)).convert('L')
    pixels = image.tobytes()
    scanner = c_void_p(z.zbar_image_scanner_create())
    frame = c_void_p(z.zbar_image_create())
    try:
        z.zbar_image_set_format(frame, int.from_bytes(b'Y800', 'little'))
        z.zbar_image_set_size(frame, *image.size)
        z.zbar_image_set_data(frame, pixels, len(pixels), None)
        assert z.zbar_scan_image(scanner, frame) == 1
        symbol = c_void_p(z.zbar_image_first_symbol(frame))
        return z.zbar_symbol_get_data(symbol).decode()
    finally:
        z.zbar_image_destroy(frame)
        z.zbar_image_scanner_destroy(scanner)


with sync_playwright() as pw:
    with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        p = browser.new_page()
        p.context.set_offline(True)
        p.set_content('<canvas style="width:148px;image-rendering:pixelated"></canvas>')
        p.add_script_tag(path=ASSETS / 'farm-invite-qr.js')
        canvas = p.locator('canvas')
        for code in ('123456', '000123', '999999', '048264'):
            assert canvas.evaluate('(c,s)=>FarmInviteQR.draw(c,s)', code)
            assert decode(canvas.screenshot()) == 'https://ld0.org/ancestral/invite/#code='+code
        for bad in ('12345', '1234567', '12345x', '123456&phone=1'):
            assert not canvas.evaluate('(c,s)=>FarmInviteQR.draw(c,s)', bad)
print('PASS invitation QR round-trips offline, including leading zeros and redraws')
