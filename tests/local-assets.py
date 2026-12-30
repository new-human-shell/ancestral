"""Same-origin HTTP app fixture for canvas exports (file: art taints canvas).

Traffic to other hosts remains blocked, following earlier offline-test semantics.
"""
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
from threading import Thread


@contextmanager
def local_assets(browser, day):
    assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'

    class QuietFiles(SimpleHTTPRequestHandler):
        def log_message(self, *_):
            pass

    server=ThreadingHTTPServer(('127.0.0.1',0),partial(QuietFiles,directory=str(assets)))
    worker=Thread(target=server.serve_forever,daemon=True)
    worker.start()
    host=f'127.0.0.1:{server.server_port}'
    url=f'http://{host}/index.html'
    fixture_globals=day['household'].__globals__
    previous=fixture_globals['URL']
    fixture_globals['URL']=url

    class LocalBrowser:
        def new_page(self,*args,**kwargs):
            page=browser.new_page(*args,**kwargs)
            # A context that is fully offline cannot load even local art.
            # Instead, intercept only external HTTP(S) requests.
            external=re.compile(r'^https?://(?!'+re.escape(host)+r'(?:/|$))')
            page.context.route(external,lambda route:route.abort())
            return page

    try:
        yield LocalBrowser()
    finally:
        fixture_globals['URL']=previous
        server.shutdown()
        server.server_close()
        worker.join(timeout=2)
