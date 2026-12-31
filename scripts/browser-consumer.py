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

version=sys.argv[2] if len(sys.argv)>2 else '18.3.1'
assert version in ('18.3.1','19.3.1')
engine=sys.argv[3] if len(sys.argv)>3 else 'chromium'
assert engine in ('chromium','webkit')
with tempfile.TemporaryDirectory() as directory:
    app=Path(directory)
    archives=[Path(sys.argv[1]).resolve()/f'markflowjs-{p}-0.2.0-rc.0.tgz' for p in ('core','data','react')]
    (app/'package.json').write_text('{"private":true,"type":"module"}')
    (app/'index.html').write_text('<meta charset="utf-8"><div id="root"></div><script type="module" src="./main.jsx"></script>')
    shutil.copyfile(Path(__file__).with_suffix('.jsx'),app/'main.jsx')
    subprocess.run(['npm','install','--ignore-scripts','--no-audit','--no-fund',*archives,
                    'react@'+version,'react-dom@'+version,'streamdown@2.8.4','katex@0.19.2','vite@8.4.6'],cwd=app,check=True)
    shutil.copyfile(Path(__file__).with_name('hydration.mjs'),app/'hydration.mjs')
    markup=subprocess.check_output(['node','--input-type=module','-e',"""
      import {createElement} from 'react'
      import {renderToString} from 'react-dom/server'
      import {Hydration} from './hydration.mjs'
      process.stdout.write(renderToString(createElement(Hydration)))
    """],cwd=app,text=True)
    assert r'\frac{1}{2}' in markup and '<math' not in markup
    entry=app/'index.html'
    entry.write_text(entry.read_text().replace('</div>',markup+'</div><script>window.initial=document.querySelector("main")</script>'))
    subprocess.run(['node','node_modules/vite/bin/vite.js','build'],cwd=app,check=True)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=app/'dist')) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as pw:
            browser=pw.webkit.launch(executable_path=pw.webkit.executable_path) if engine=='webkit' else pw.chromium.launch(executable_path=os.getenv('MARKFLOW_CHROMIUM') or None)
            print(engine,browser.version)
            page=browser.new_page(viewport={'width':390,'height':820})
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.goto(f'http://127.0.0.1:{server.server_port}')
            expect(page.locator('math mfrac')).to_have_count(1)
            page.locator('#counter').click()
            expect(page.locator('#counter')).to_have_text('1')
            page.get_by_role('tab',name='B',exact=True).click()
            expect(page.get_by_role('tabpanel')).to_have_text('second')
            assert page.evaluate("initial===document.querySelector('main') && recovery.length===0")
            page.evaluate("example()")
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
            for name in ['Markflow','Streamdown']:
                links=page.evaluate('name=>protocols(name)',name)
                print(name,links)
                assert [item[0] for item in links]==['web','mail','local','hash'],links
                assert not any(href and href.lower().startswith(('javascript:','data:')) for _,href,_ in links)
            for size,repeats in [(9,0),(72,0),(64,60),(256,60),(512,180)]:
                runs={'Markflow':[], 'Streamdown':[]}
                for i in range(4):
                    for name in (runs if i%2==0 else reversed(runs)):
                        runs[name].append(page.evaluate('args=>trial(...args)',[name,size,repeats]))
                for name,samples in runs.items():
                    print(name,size,*(round(statistics.median(s[k] for s in samples[1:]),1) for k in ['elapsed','wall']),samples[-1],flush=True)
                    assert all(s['react']==version and s['exact'] and s['items']==(repeats*2 or 16)
                               and s['blocked'] for s in samples),samples
                    if name=='Markflow':
                        assert all(s['selection']==s['afterSelection']=='مرحبا' and
                                   s['afterCancel']==s['items'] for s in samples),samples
            assert not errors,errors
            browser.close()
        server.shutdown()
