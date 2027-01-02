"""Verify copied, source-matched guide examples in an isolated local installation."""
import base64
import hashlib
import json
import os
from pathlib import Path
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request
from playwright.sync_api import expect, sync_playwright

site = Path(__file__).resolve().parent
copies = Path(sys.argv[1]).resolve()
samples = site / "docs/samples"
assert (copies / "3").read_text() == "npx vite"
outputs = {
    "decode": "finished مرحبا Tokyo",
    "stream": "gap 1\nfinished Gate B4",
    "inspect": "applied\n0",
    "data": '75.00\n[{"amount":200},{"amount":100}]',
    "basic": '<p dir="auto">~~later~~</p>',
    "registry": "true true",
    "archive": "true true",
    "diagram": "2\nWorld",
    "sdk": "finished Gate **B4** مرحبًا",
}


def install(tmp, script):
    source = samples / script
    if len(sys.argv) > 2:
        # Release checks must exercise the tested tarballs, even before a version exists on npm.
        text = source.read_text()
        for name in ("core", "data", "react"):
            spec = f"@markflowjs/{name}@0.2.0"
            if spec in text:
                archive = f"markflowjs-{name}-0.3.0.tgz"
                shutil.copyfile(Path(sys.argv[2]) / archive, tmp / archive)
                text = text.replace(spec, f'"$TMPDIR/{archive}"')
        source = tmp / script
        source.write_text(text)
    subprocess.run(["sh", "-ec", '. "$1"\nprintf "%s" "$app" > "$TMPDIR/location"',
                    "sh", source], cwd=site.parent, check=True)
    app = Path((tmp / "location").read_text())
    tree = json.loads((app / "package-lock.json").read_bytes())["packages"]
    expected = {"core"}
    if script != "dom.sh":
        expected.add("data")
    if script in ("setup.sh", "preview.sh"):
        expected.add("react")
    assert {key.split("/")[-1] for key in tree if key.startswith("node_modules/@markflowjs/")} == expected
    for name in expected:
        entry = tree["node_modules/@markflowjs/" + name]
        assert entry["version"] == ("0.3.0" if len(sys.argv) > 2 else "0.2.0") and not entry.get("link")
        if len(sys.argv) == 2:
            assert entry["resolved"].startswith("https://registry.npmjs.org/@markflowjs/")
    return app


def integrity(app, package):
    lock = json.loads((app / "package-lock.json").read_bytes())
    return lock["packages"]["node_modules/@markflowjs/" + package]["integrity"]


def setup(tmp):
    for file in samples.iterdir():
        if (copies / file.name).read_bytes() != file.read_bytes():
            raise ValueError(file.name)
    app = install(tmp, "setup.sh")
    for package in ["core", "react", "data"]:
        path = app / "node_modules/@markflowjs" / package
        assert path.is_dir() and path.resolve() == path
        if len(sys.argv) > 2:
            archive = Path(sys.argv[2]) / f"markflowjs-{package}-0.3.0.tgz"
            assert integrity(app, package) == "sha512-" + base64.b64encode(
                hashlib.sha512(archive.read_bytes()).digest()).decode()
    subprocess.run(["npm", "ls", "@markflowjs/core", "--all"], cwd=app, check=True)
    check = ("const parent = import.meta.resolve('@markflowjs/react');"
             "if(import.meta.resolve('@markflowjs/core', parent) !== import.meta.resolve('@markflowjs/core')) "
             "throw Error('Core mismatch')")
    subprocess.run(["node", "--experimental-import-meta-resolve", "--input-type=module", "-e", check],
                   cwd=app, check=True)
    for file in samples.iterdir():
        if file.suffix in {".jsx", ".css"} or file.stem in outputs:
            shutil.copyfile(file, app / file.name)
    subprocess.run(["npm", "install", "ai@7.1.20", "shiki@4.8.2", "react-markdown@10.1.0",
                    "typescript@5.9.3", "@types/react@19.3.4"], cwd=app, check=True)
    shutil.copyfile(site / "consumer.mts", app / "consumer.mts")
    subprocess.run(["node", "node_modules/typescript/bin/tsc", "--noEmit", "--strict",
                    "--module", "nodenext", "--target", "es2022", "consumer.mts"], cwd=app, check=True)
    shutil.copyfile(site / "candidate.mts", app / "candidate.mts")
    subprocess.run(["node", "node_modules/typescript/bin/tsc", "--noEmit", "--strict",
                    "--module", "nodenext", "--target", "es2022", "candidate.mts"], cwd=app, check=True)
    subprocess.run(["node", "candidate.mts"], cwd=app, check=True)
    for key, expected in outputs.items():
        result = subprocess.check_output(["node", key + ".mjs"], cwd=app, text=True).strip()
        assert result == expected, (key, result)
    print("Passed package imports, strict TypeScript consumer and nine Node examples.")
    return app

def journey(page, base):
    page.goto(base)
    expect(page.locator("h2")).to_have_text("Hello Markflow")
    expect(page.locator("p")).to_have_css("direction", "rtl")
    expect(page.locator("strong")).to_have_text("بالعالم")
    page.goto(base + "chat.html")
    status = page.get_by_role("status")

    def click(name):
        page.get_by_role("button", name=name, exact=True).click()

    click("Send")
    expect(status).to_have_text("streaming")
    expect(page.locator("article")).to_contain_text("Flight")
    click("Cancel")
    expect(status).to_have_text("cancelled")
    snapshot = page.locator("article").inner_text()
    page.wait_for_timeout(450)
    assert page.locator("article").inner_text() == snapshot
    click("Retry")
    expect(status).to_have_text("finished", timeout=7000)
    expect(page.locator("article strong")).to_have_text("B4")
    expect(page.locator("article")).to_contain_text("البوابة")
    page.get_by_label("Question").fill("/fail")
    click("Send")
    expect(status).to_contain_text("Stream failed")
    expect(page.locator("section")).to_contain_text("B4")
    page.get_by_label("Question").fill("again")
    click("Send")
    expect(status).to_have_text("finished", timeout=7000)
    page.goto(base + "components.html")
    expect(page.get_by_role("button", name="نسخ المثال")).to_be_visible()
    expect(page.locator(".reply .markflow")).to_have_css("color", "rgb(241, 247, 246)")
    expect(page.locator("header h2")).to_have_text("Header")
    expect(page.locator("mark")).to_have_text("B4")
    expect(page.locator("#colors pre span").first).to_be_visible()
    mixed = page.locator("#mixed")
    code = mixed.locator("pre code")
    expected = 'const city = "الرياض"\r\nconst count = 2\nconst ok = true'
    for label in ("Copy available", "Copy code"):
        if label == "Copy code":
            mixed.locator("p").click(click_count=3)
            page.evaluate("document.querySelector('#mixed > button').click()")
            expect(mixed.get_by_role("button", name=label)).to_be_visible()
            assert page.evaluate("getSelection().toString().trim()") == "رسالة Hello"
        expect(code).to_have_css("direction", "ltr")
        assert code.text_content() == expected
        expect(code.locator("span").first).to_be_visible()
        assert code.evaluate("e=>new Set([...e.children].map(t=>getComputedStyle(t).color)).size") > 1
        mixed.get_by_role("button", name=label).click()
        assert page.evaluate("navigator.clipboard.readText()") == expected
    expect(page.locator("strong")).to_have_text(["Before", "After"])
    click("تقدم")
    expect(page.locator("[data-steps]")).to_contain_text("2 / 2")
    click("من البداية")
    expect(page.locator("[data-steps]")).to_contain_text("1 / 2")
    click("Confirm")
    click("Retry")
    expect(page.locator("output")).to_have_text("done")
    if len(sys.argv) > 2:
        page.goto(base+"icons.html")
        expect(page.locator("figure svg")).to_have_count(2)
        expect(page.get_by_role("img",name="كاميرا")).to_be_visible()
        expect(page.locator("#selected")).to_contain_text("Fallback")
        expect(page.locator("#selected svg")).to_have_count(1)


def react_pages(app):
    for key in ["chat", "components"]:
        (app / (key + ".html")).write_text((app / "index.html").read_text().replace("main.jsx", key + ".jsx"))
    (app / "components.jsx").write_text(r"""
import React from 'react'
import { createRoot } from 'react-dom/client'
import { applyInput, createDocument, parseDocument } from '@markflowjs/core'
import Original from 'react-markdown'
import { CopyReply } from './CopyReply.jsx'
import { Heading } from './Heading.jsx'
import { Steps } from './Steps.jsx'
import { Colors } from './Colors.jsx'
import { Receipt } from './Receipt.jsx'
import { Switch } from './Switch.jsx'
import './app.css'
const doc = parseDocument('~~~js\nconst x = 1\n~~~')
const identity = { messageId: 'mixed', generation: 1 }
const send = (doc, kind, text) => applyInput(doc, { ...identity, kind, text, seq: doc.seq + 1 })
const first = send(createDocument(identity), 'append', 'رسالة Hello\r\n\r\n~~~ts\r\nconst city = "الرياض"\r')
const opened = send(first, 'append', '\nconst count = 2\nconst ok = true')
const finished = send(send(opened, 'append', '\r\n~~~'), 'finish')
function Mixed() {
  const [closed, close] = React.useState(false)
  return <div id="mixed" dir="rtl">
    <Colors document={closed ? finished : opened} />
    <button onClick={() => close(true)}>Finish stream</button>
  </div>
}
let calls = 0
createRoot(document.getElementById('root')).render(<>
  <div className="reply"><CopyReply document={doc} /></div>
  <Steps />
  <Mixed />
  <Heading document={parseDocument('## Header\n\nB4')} />
  <div id="colors"><Colors document={doc} /></div>
  <Receipt allowed document={doc} onConfirm={async () => { if (++calls === 1) throw Error() }} />
  <Switch enabled={false} Original={Original} markdown="**Before**" />
  <Switch enabled Original={Original} markdown="**After**" />
</>)
""")


def test_browser(app, visit):
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = str(sock.getsockname()[1])
    base = "http://127.0.0.1:" + port + "/"
    server = subprocess.Popen(["node", "node_modules/vite/bin/vite.js", "--host", "127.0.0.1",
                               "--port", port, "--strictPort"], cwd=app)
    try:
        for _ in range(100):
            try:
                urllib.request.urlopen(base, timeout=2).close()
                break
            except OSError:
                time.sleep(.1)
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv("MARKFLOW_CHROMIUM") or None)
            page = browser.new_page(permissions=["clipboard-read", "clipboard-write"])
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("request", lambda r: errors.append(r.url) if not r.url.startswith(base) else None)
            visit(page, base)
            assert not errors, errors
            browser.close()
    finally:
        server.terminate()
        server.wait()



def preview(page, base):
    scripts = []
    page.on("request", lambda r: scripts.append(r.url) if r.resource_type=="script" else None)
    page.goto(base)
    expect(page.get_by_text("Gate",exact=True)).to_be_visible()
    def fetched(engine):
        return any(engine in url for url in scripts)
    assert not fetched("katex") and not fetched("mermaid"), scripts
    cold = len(scripts)
    page.get_by_text("Fraction",exact=True).click()
    expect(page.locator("mfrac")).to_have_count(1,timeout=15000)
    assert fetched("katex") and not fetched("mermaid"), scripts
    math = len(scripts)
    page.get_by_text("Flow",exact=True).click()
    page.wait_for_function("document.querySelector('img[data-flowchart]')?.naturalWidth > 0")
    assert fetched("mermaid"), scripts
    print("Preview script requests (cold / fraction / flow cumulative)", cold, math, len(scripts))
    page.route("**/*katex*", lambda route: route.abort())
    page.reload()
    page.get_by_text("Fraction",exact=True).click()
    expect(page.get_by_text("Engine unavailable")).to_be_visible()
    expect(page.locator("pre").first).to_have_text(r"\frac{1}{2}")


def verify_preview(app):
    assert subprocess.check_output(["node", "scope.mjs"], cwd=app, text=True).strip() == "true true true true"
    subprocess.run(["sh", "engines.sh"], cwd=app, check=True)
    report = subprocess.check_output(["node", "report.mjs"], cwd=app, text=True)
    assert report.splitlines() == ["75.00", '"id","amount"', '"A","100"', '"B","200"',
                                   "[ 100, 200 ]", "scatter3d", "2"], report
    test_browser(app, preview)
    assert subprocess.check_output(["node","cancel.mjs"], cwd=app, text=True).strip() == "cancelled true true"
    subprocess.run(["sh", "analysis.sh"], cwd=app, check=True)
    analysis = subprocess.check_output(["node", "analysis.mjs"], cwd=app, text=True)
    assert analysis.splitlines() == ["[[2],[1]]", "3", "true"], analysis
    print("Passed standalone example, scoped SSR, cancellation, engine loading, reports and calculations.")


def dom_journey(page, base):
    page.goto(base)
    root = page.locator("article")
    status = page.locator("output")
    expect(root.locator("h2")).to_have_text("Gate B4")
    page.get_by_text("Replay",exact=True).click()
    strong = root.locator("strong")
    expect(strong).to_have_text("مفتوحة")
    expect(root.locator("p").first).to_have_css("direction","rtl")
    expect(root.locator("code").first).to_have_css("direction","ltr")
    strong.evaluate("el=>getSelection().selectAllChildren(el)")
    expect(root.locator("tbody td").last).to_have_text("3")
    page.get_by_text("Cancel",exact=True).click()
    expect(status).to_have_text("cancelled")
    assert page.evaluate("getSelection().toString()") == "مفتوحة"
    page.wait_for_timeout(600)
    expect(status).to_have_text("cancelled")
    page.get_by_text("Replay",exact=True).click()
    strong.evaluate("el=>getSelection().selectAllChildren(el)")
    expect(status).to_have_text("finished",timeout=10000)
    assert page.evaluate("getSelection().toString()") == "مفتوحة"
    expect(root.locator("li a")).to_have_attribute("href","https://example.org/")
    expect(root.locator("blockquote em")).to_have_text("Ready")
    expect(root.locator("pre code")).to_have_text("const x = 2")
    expect(root.locator("pre")).to_have_css("direction","ltr")
    expect(root.locator("img,script,button,iframe")).to_have_count(0)
    expect(root).to_contain_text('<img src="/blocked">')
    assert not any("blocked" in r for r in page.evaluate("performance.getEntriesByType('resource').map(e=>e.name)"))


def check_dom(app, host):
    entry = (copies / "reply.mjs").read_text()
    if host!="dom":
        module = {"element":"element.mjs","vue":"vue-dom.mjs","svelte":"svelte-dom.mjs"}[host]
        shutil.copyfile(copies / module, app / module)
        if host=="svelte":
            shutil.copyfile(copies / "Dom.svelte",app / "Dom.svelte")
        entry = entry.replace("mountMarkdown as attach } from '@markflowjs/core/dom'", "attach } from './"+module+"'")
    (app / "reply.mjs").write_text(entry)
    (app / "index.html").write_text((app / "index.html").read_text().replace("vanilla.mjs","reply.mjs"))
    test_browser(app, dom_journey)
    print("Passed formatted DOM stream:", host)


def check_readers(app):
    subprocess.run(["sh","readers.sh"], cwd=app,check=True)
    def example(name):
        shutil.copyfile(copies / name, app / name)
        return subprocess.check_output(["node",name],cwd=app,text=True).splitlines()
    parts = json.loads(example("resume.mjs")[0])
    assert [item["kind"] for item in parts] == ["text","tool","source","text"]
    assert [p.get("markdown") for p in parts] == ["Gate",None,None,"**B4**"]
    assert parts[1]["callId"]=="call" and parts[2]["sourceId"]=="schedule"
    assert example("restore.mjs")[-1] == "true true true true"
    assert example("surfaces.mjs") == ["B4","Waiting","A1 B4","null","B4","Unsupported"]
    assert example("run.mjs") == ["Gate lookup finished true"]
    print("Passed AI SDK resume, SpecStream, A2UI, OpenUI and AG-UI display fixtures.")


def check_vanilla(page, base):
    page.goto(base)
    status = page.locator("output")
    article = page.locator("article")
    page.get_by_role("button", name="Replay").press("Enter")
    expect(status).to_have_text("streaming")
    page.get_by_role("button", name="Cancel").click()
    expect(status).to_have_text("cancelled")
    prefix = article.inner_text()
    assert prefix.startswith("## Flight")
    page.wait_for_timeout(500)
    assert article.inner_text() == prefix
    page.get_by_role("button", name="Replay").click()
    expect(status).to_have_text("finished")
    expect(page.get_by_role("button", name="Cancel")).to_be_disabled()
    expect(page.locator("main > p")).to_have_text("Average: 75.00")
    expect(article.locator("pre").filter(has_text="البوابة B4")).to_have_css("direction", "rtl")
    expect(article).to_contain_text('<img src="/blocked"')
    expect(article.locator("img")).to_have_count(0)


def verify_host(app, host):
    # Inspect the realized tree, not just direct manifest entries.
    result = subprocess.check_output(["npm", "ls", "--all", "--json"], cwd=app)
    tree = json.loads(result)
    def installed(node):
        for name, child in node.get("dependencies", {}).items():
            yield name
            yield from installed(child)
    assert not {"react", "react-dom", "@markflowjs/react"}.intersection(installed(tree))
    for package in ("core", "data"):
        assert tree["dependencies"]["@markflowjs/" + package]["version"] == ("0.3.0" if len(sys.argv) > 2 else "0.2.0")
        assert not (app / "node_modules/@markflowjs" / package).is_symlink()
    def check(page, base):
        check_vanilla(page, base)
        if host == "vanilla":
            expect(page.locator("article h2")).to_have_text("Flight MF 204")
        else:
            expect(page.locator("article pre").first).to_have_text("## Flight MF 204")
    test_browser(app, check)
    print("Passed", host, "without React: cancel, replay, finish, RTL, trusted data and literal HTML.")


def verify_vanilla(tmp, react):
    app = install(tmp, "vanilla.sh")
    for package in ("core", "data"):
        assert integrity(app, package) == integrity(react, package)
    for file in ["vanilla.mjs", "view.mjs", "typed.mts"]:
        shutil.copyfile(copies / file, app / file)
    subprocess.run(["node", "node_modules/typescript/bin/tsc", "--strict", "--noEmit",
                    "--target", "es2022", "--module", "nodenext", "typed.mts"], cwd=app, check=True)
    assert subprocess.check_output(["node", "typed.mts"], cwd=app, text=True).strip() == "finished البوابة B4 75.00"
    verify_host(app, "vanilla")
    for host, files, commands in [
        ("vue", ["vue-view.mjs"], [["--save-exact", "vue@3.5.48"]]),
        ("svelte", ["svelte-view.mjs", "Reply.svelte", "vite.config.mjs"],
         [["--save-exact", "svelte@5.63.0"], ["-D", "--save-exact", "@sveltejs/vite-plugin-svelte@7.4.0"]]),
    ]:
        variant = tmp / host
        shutil.copytree(app, variant, ignore=shutil.ignore_patterns("node_modules"))
        for args in commands:
            subprocess.run(["npm", "install", *args], cwd=variant, check=True)
        for file in files:
            shutil.copyfile(copies / file, variant / file)
        entry = variant / "vanilla.mjs"
        entry.write_text(entry.read_text().replace("./view.mjs", "./" + host + "-view.mjs"))
        verify_host(variant, host)
        check_dom(variant, host)
    dom = install(tmp, "dom.sh")
    assert integrity(dom, "core") == integrity(react, "core")
    assert not (dom / "node_modules/react").exists()
    check_dom(dom, "dom")
    check_dom(dom, "element")


with tempfile.TemporaryDirectory() as folder:
    os.environ.pop("NODE_PATH", None)
    os.environ.update(TMPDIR=folder, npm_config_prefer_offline="true", npm_config_ignore_scripts="true",
                      npm_config_fund="false", npm_config_audit="false", npm_config_loglevel="error")
    app = setup(Path(folder))
    if len(sys.argv) > 2:
        from check_icons import check_icons
        check_icons(app, copies)
    react_pages(app)
    test_browser(app, journey)
    print("Passed first render, chat lifecycle, history, recovery and six component examples.")
    verify_vanilla(Path(folder), app)

    preview_app = install(Path(folder), "preview.sh")
    for file in ("Preview.jsx","report.mjs","engines.sh","scope.mjs","analysis.sh","analysis.mjs","cancel.mjs"):
        shutil.copyfile(copies / file, preview_app / file)
    for package in ("core","data","react"):
        assert integrity(preview_app,package) == integrity(app,package)
    verify_preview(preview_app)
    for file in ("readers.sh", "gate-addon.mjs", "addon.mjs"):
        shutil.copyfile(copies / file, preview_app / file)
    assert subprocess.check_output(["node","addon.mjs"],cwd=preview_app,text=True).strip()=="true true true"
    check_readers(preview_app)
