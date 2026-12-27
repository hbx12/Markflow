"""Check LF, CRLF and CR guide inputs in isolation. Replaces the clipboard."""
import os
from pathlib import Path
import json
import shutil
import socket
import subprocess
import tempfile
import time
import urllib.request
from playwright.sync_api import expect, sync_playwright

site = Path(__file__).resolve().parent


def catalog(root):
    return json.loads(subprocess.check_output([
        "node", "--input-type=module", "-e",
        "import {catalog} from './docs/catalog.mjs'; console.log(JSON.stringify(catalog()))"
    ], cwd=root))


def check_page(root, browser, mode, sample):
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = str(sock.getsockname()[1])
    base = "http://127.0.0.1:" + port + "/"
    server = subprocess.Popen(["node", "node_modules/vite/bin/vite.js", *mode,
                               "--host", "127.0.0.1", "--port", port, "--strictPort"], cwd=root)
    try:
        for _ in range(100):
            try:
                urllib.request.urlopen(base, timeout=2).close()
                break
            except OSError:
                time.sleep(.1)
        page = browser.new_page(permissions=["clipboard-read", "clipboard-write"])
        page.goto(base + "#docs/start")
        expect(page.locator(".live-doc strong")).to_have_text("بالعالم", timeout=12000)
        expect(page.locator(".outline a")).to_have_count(3)
        page.locator(".snippet button").first.click()
        expect(page.locator(".snippet [role=status]").first).to_have_text("Copied")
        assert page.evaluate("navigator.clipboard.readText()").replace("\r\n","\n") == sample
        page.locator(".copy-page").click()
        expect(page.locator(".copy-page")).to_have_text("Copied")
        text = page.evaluate("navigator.clipboard.readText()").replace("\r\n","\n")
        assert sample in text and "{{" not in text and "{#install}" not in text
        page.close()
        return text
    finally:
        server.terminate()
        server.wait()


with tempfile.TemporaryDirectory() as temp:
    root = Path(temp)
    for path in site.iterdir():
        if path.suffix in {".jsx",".html",".css",".svg",".js"} or path.name in {"package.json", "mixed-reply.md"}:
            shutil.copyfile(path, root/path.name)
    shutil.copytree(site/"docs", root/"docs")
    try:
        (root/"node_modules").symlink_to(site/"node_modules", target_is_directory=True)
    except OSError:
        # Some Windows accounts cannot create symbolic links.
        shutil.copytree(site/"node_modules", root/"node_modules", ignore=shutil.ignore_patterns(".vite"))
    files = {p:p.read_text(encoding="utf-8-sig") for p in (root/"docs").rglob("*") if p.is_file()}

    def write(eol, bom=""):
        for path, text in files.items():
            path.write_bytes((bom + text.replace("\n",eol)).encode())

    write("\n")
    expected = catalog(root)
    write("\r\n")
    assert catalog(root) == expected
    write("\r", "\ufeff")
    assert catalog(root) == expected
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("MARKFLOW_CHROMIUM") or None)
        sample = expected["samples"]["setup.sh"]
        write("\n")
        baseline = check_page(root, browser, [], sample)
        write("\r\n")
        assert b"\r\n" in (root/"docs/en/start.md").read_bytes()
        assert check_page(root, browser, [], sample) == baseline
        subprocess.run(["node", "node_modules/vite/bin/vite.js", "build", "--logLevel", "error"],
                       cwd=root, check=True)
        assert check_page(root, browser, ["preview"], sample) == baseline
        browser.close()
    print("LF, CR+BOM and CRLF catalogs match. CRLF dev, build, preview and clipboard passed.")
