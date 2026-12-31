"""Exercise the built static site from a project subdirectory."""
import os
from pathlib import Path
from check_guides import guides
from check_lab import playground
from tempfile import TemporaryDirectory
from threading import Thread
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import shutil
import sys
from playwright.sync_api import expect, sync_playwright


def journey(browser, base):
    page = browser.new_page(viewport={"width": 1360, "height": 800},
                            permissions=["clipboard-read", "clipboard-write"])
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.on("request", lambda r: errors.append(r.url) if not r.url.startswith(base) else None)
    page.set_default_timeout(5000)

    def click(name):
        page.get_by_role("button", name=name, exact=True).click()

    def link(name):
        page.get_by_role("link", name=name, exact=True).first.click()

    def pause():
        click("Pause")
        count = page.locator("progress").get_attribute("value")
        page.wait_for_timeout(300)
        assert count == page.locator("progress").get_attribute("value")
        click("Resume")
        page.wait_for_function("(n) => document.querySelector('progress').value > n", arg=int(count))

    def copy_block(label, expected, confirmation="Copied"):
        control = page.locator(".output [data-markflow-copy]").get_by_role("button", name=label, exact=True)
        control.press("Enter")
        expect(control).to_be_focused()
        expect(control).to_have_attribute("title", confirmation)
        assert page.evaluate("navigator.clipboard.readText()") == expected
        expect(control.locator("svg")).to_have_attribute("stroke","currentColor")

    def wave():
        return page.locator("canvas").evaluate("e=>e.toDataURL()")

    def colors():
        return page.locator(".output").evaluate_all("""panels => panels.map(panel =>
          [...new Set([...panel.querySelectorAll("pre span")].filter(e => !e.childElementCount && e.innerText.trim())
            .map(e=>getComputedStyle(e).color))])""")

    if "--experiments" in sys.argv:
        from check_experiments import experiments,mobile_resources
        experiments(page, base)
        mobile_resources(browser,base)
        assert not errors, errors
        page.close()
        return
    if "--lab" in sys.argv:
        playground(page, base)
        assert not errors, errors
        page.close()
        return
    if "--guides" in sys.argv:
        page.goto(base+"#docs")
        guides(page,base,Path(sys.argv[1]) if sys.argv[1] != "--guides" else None)
        assert not errors, errors
        page.close()
        return
    page.goto(base)
    skip = page.get_by_role("button", name="Skip to content")
    expect(skip).to_be_attached()
    page.keyboard.press("Tab")
    expect(skip).to_be_focused()
    page.keyboard.press("Enter")
    expect(page.locator("main")).to_be_focused()
    pause()
    click("Replay")
    expect(page.locator(".output table")).to_be_visible()
    page.evaluate("window.scrollTo(0,0)")
    page.wait_for_timeout(5100)
    frame = wave()
    page.wait_for_timeout(400)
    page.wait_for_function("s=>document.querySelector('canvas').toDataURL()!==s",arg=frame, polling=150)
    page.locator(".phases button").last.click()
    expect(page.locator(".stages .markflow strong").last).to_have_text("B4")
    click("Use default")
    expect(page.locator(".plain .markflow")).to_be_visible()
    click("English first")
    expect(page.locator(".greeting p")).to_have_css("direction","ltr")
    page.wait_for_timeout(300)
    frame = wave()
    page.wait_for_timeout(350)
    assert frame == wave()
    link("Compare")
    pause()
    expect(page.get_by_role("button",name="Diagram",exact=True)).to_have_count(0)
    click("Code")
    page.wait_for_function('document.querySelector("progress").value >= 10')
    click("Pause")
    expect(page.locator(".output pre")).to_have_count(2)
    expect(page.locator("[data-markflow-code-header] bdi")).to_have_text("jsx")
    page.wait_for_function("""new Set([...document.querySelectorAll('.markflow pre span')]
      .map(e=>getComputedStyle(e).color)).size >= 3""")
    page.locator("summary").click()
    source = "\n".join(page.locator(".source > span").all_text_contents())
    assert len(source) == 9 * int(page.locator("progress").get_attribute("value"))
    partial = source.split("~~~jsx")[1].strip()
    assert page.locator(".markflow pre").text_content().strip() == partial
    copy_block("Copy available",page.locator(".markflow pre").text_content())
    # Streamdown wraps lines in separate elements. Check the visible prefix.
    assert page.locator(".other pre").inner_text().split() == partial.split()
    click("Resume")
    expect(page.locator(".status")).to_have_text("Complete")
    expect(page.locator(".other [data-streamdown=code-block] button").first).to_be_visible()
    page.wait_for_function("""[...document.querySelectorAll('.output')].every(panel=>
      new Set([...panel.querySelectorAll('pre span')].map(x=>getComputedStyle(x).color)).size >= 4)""")
    original = "\n".join(page.locator(".source > span").all_text_contents())
    expected = original.split("~~~jsx\n")[1].split("\n~~~")[0]
    copy_block("Copy code",expected)
    dark = colors()
    click("Light mode")
    page.wait_for_function("""previous=>[...document.querySelectorAll('.output')].every((panel,i)=>
      [...panel.querySelectorAll('pre span')].some(x=>!previous[i].includes(getComputedStyle(x).color)))""",arg=dark)
    light = colors()
    copy_block("Copy code",expected)
    assert all(len(c)>=4 for c in dark+light), (dark,light)
    print("Distinct token colors per panel",list(map(len,dark)),list(map(len,light)))
    click("Dark mode")
    click("Table")
    expect(page.locator(".output table")).to_have_count(2)
    expect(page.locator(".status")).to_have_text("Complete")
    for table in page.locator(".output table").all():
        expect(table).to_contain_text("東京")
    page.locator("summary").click()
    expect(page.locator(".source")).to_contain_text("11:45")
    copy_block("Copy Markdown table","| City | Gate | Local time |\n| :--- | :---: | ---: |\n| الرياض | B2 | 09:20 |\n| London | A4 | 11:45 |\n| 東京 | C7 | 15:00 |")
    click("Replay")
    pause()
    link("Docs")
    guides(page,base,Path(sys.argv[1]) if len(sys.argv)>1 else None)
    link("Home")
    page.emulate_media(reduced_motion="reduce")
    click("Code")
    expect(page.locator(".status")).to_have_text("Complete")
    expect(page.locator(".output code")).to_contain_text("function Welcome")
    click("Diagram")
    click("Server")
    expect(page.locator(".nodes+p")).to_contain_text("server checks")
    click("Light mode")
    assert page.locator("canvas").evaluate("e=>e.getContext('2d').getTransform().a") == 2
    click("العربية")
    page.reload()
    expect(page.locator("html")).to_have_attribute("dir","rtl")
    expect(page.locator("html")).to_have_attribute("data-theme","light")
    expect(page.locator(".status")).to_have_text("اكتمل")
    expect(page.locator(".output figure")).to_be_attached()
    copy_block("نسخ جدول Markdown","| المنطقة | التأخير | الحالة |\n| :--- | ---: | :--- |\n| الرياض | 18 ms | جاهز |\n| لندن | 32 ms | جاهز |\n| طوكيو | 41 ms | جاهز |","تم النسخ")
    copy_block("نسخ الكود",'const regions = ["ruh", "lhr", "tyo"]',"تم النسخ")
    frame = page.locator("canvas").evaluate("e=>e.toDataURL()")
    page.wait_for_timeout(250)
    assert frame == page.locator("canvas").evaluate("e=>e.toDataURL()")
    for lang, links in (("ar",["الرئيسية","المقارنة","الوثائق"]),("en",["Home","Compare","Docs"])):
        if lang=="en":
            click("English")
            click("Dark mode")
        for width in [320,353,390,430,1360]:
            page.set_viewport_size({"width":width,"height":860})
            for name in links:
                link(name)
                expect(page.locator("nav [aria-current]")).to_have_text(name)
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (width,name)
                if name == links[0]:
                    pill = page.locator(".quick-install")
                    expect(pill).to_have_css("direction", "ltr")
                    methods = page.locator(".install-method")
                    expect(methods.locator('[aria-pressed=true]')).to_have_text("npm")
                    for method, command, lines in [
                        ("npm", "npm install @markflowjs/core @markflowjs/react", 2),
                        ("npx", "npx npm@latest install @markflowjs/core @markflowjs/react", 3),
                    ]:
                        methods.get_by_role("button", name=method).press("Enter")
                        expect(methods.locator('[aria-pressed=true]')).to_have_text(method)
                        code = pill.locator("code")
                        assert code.text_content() == command
                        assert code.evaluate("""(el, lines) => el.scrollWidth <= el.clientWidth &&
                            el.clientHeight <= lines * parseFloat(getComputedStyle(el).lineHeight) + 13""", lines), (lang,width,method)
                        button = pill.get_by_role("button", name="Copy install command for React" if lang=="en" else "نسخ أمر تثبيت Markflow لمشروع React")
                        button.press("Enter")
                        expect(button).to_be_focused()
                        expect(pill.get_by_role("status")).to_have_text("Copied" if lang=="en" else "تم النسخ")
                        assert page.evaluate("navigator.clipboard.readText()") == command
                    methods.get_by_role("button", name="npm").click()
                for href in page.locator("a").evaluate_all("els=>els.map(a=>a.href)"):
                    assert href.startswith(base+"#") or href == "https://github.com/hbx12/Markflow", href
    link("Home")
    link("Get started")
    expect(page.locator("article")).to_contain_text("main.jsx")
    assert not errors, errors
    print("Passed playback, comparison, diagram, docs, clipboard, reduced motion, themes and layout.")
    page.close()


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


with TemporaryDirectory() as folder, sync_playwright() as pw:
    shutil.copytree(Path(__file__).parent/"dist", Path(folder)/"project")
    with ThreadingHTTPServer(("127.0.0.1",0),lambda *args: Handler(*args,directory=folder)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("MARKFLOW_CHROMIUM") or None)
        try:
            journey(browser, f"http://127.0.0.1:{server.server_port}/project/")
        finally:
            browser.close()
            server.shutdown()
