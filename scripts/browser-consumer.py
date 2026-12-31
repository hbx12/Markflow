"""Pass a directory of candidate archives. Build an isolated production React 18 client."""
from pathlib import Path
import os
import shutil
import statistics
import subprocess
import sys
import tempfile
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright,expect

with tempfile.TemporaryDirectory() as directory:
    app=Path(directory)
    archives=[Path(sys.argv[1]).resolve()/f'markflowjs-{p}-0.2.0-rc.0.tgz' for p in ('core','data','react')]
    (app/'package.json').write_text('{"private":true,"type":"module"}')
    (app/'index.html').write_text('<meta charset="utf-8"><div id="root"></div><script type="module" src="./main.jsx"></script>')
    shutil.copyfile(Path(__file__).with_suffix('.jsx'),app/'main.jsx')
    subprocess.run(['npm','install','--ignore-scripts','--no-audit','--no-fund',*archives,
                    'react@18.3.1','react-dom@18.3.1','streamdown@2.8.4','vite@8.4.6'],cwd=app,check=True)
    subprocess.run(['node','node_modules/vite/bin/vite.js','build'],cwd=app,check=True)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=app/'dist')) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.getenv('MARKFLOW_CHROMIUM') or None)
            print('Chromium',browser.version)
            page=browser.new_page(viewport={'width':390,'height':820})
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.goto(f'http://127.0.0.1:{server.server_port}')
            expect(page.locator('mark')).to_have_text('Report')
            expect(page.locator('cite')).to_have_text('Local example')
            button=page.get_by_role('button',name='Read page')
            button.click()
            expect(page.locator('output')).to_have_text('9')
            expect(page.locator('tr')).to_have_count(2)
            assert page.locator('rect').evaluate_all('nodes=>nodes.map(n=>n.height.baseVal.value)')==[40,50]
            page.get_by_text('History').click()
            expect(button).to_have_count(0)
            expect(page.locator('code')).to_contain_text('app.report')
            for size in [9,72]:
                for name in ['Markflow','Streamdown']:
                    samples=[page.evaluate('([name,size])=>trial(name,size)',[name,size]) for _ in range(4)]
                    assert all(s['react']=='18.3.1' and s['length']==277 and s['items']==16 and s['blocked'] and s['selection']=='مرحبا' for s in samples),samples
                    if name=='Markflow':
                        assert all(s['literal'] for s in samples),samples
                    print(name,size,statistics.median(s['elapsed'] for s in samples[1:]),samples[-1])
            assert not errors,errors
            browser.close()
        server.shutdown()
