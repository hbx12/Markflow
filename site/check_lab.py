"""Exercise the editor with a real clipboard, local renderer pair and synthetic input."""
from pathlib import Path
from playwright.sync_api import expect


def live_code(page, editor, mark):
    header = mark.locator("[data-markflow-code-header]")
    code = mark.locator("pre code")
    start = "~~~ts filename=gate.ts\n"
    prefix = 'const gate: string = "B4"'
    editor.fill(start + prefix)
    expect(header.locator("bdi")).to_have_text("ts")
    expect(header.get_by_role("button", name="Copy available")).to_be_visible()
    colors = """el => [...new Set([...el.querySelectorAll('span')]
      .filter(s=>s.textContent.trim()).map(s=>getComputedStyle(s).color))]"""
    expect(code.locator("span").first).to_be_visible()
    dark = code.evaluate(colors)
    assert len(dark) >= 3, dark
    # Check each committed edit for a text mismatch or loss of warm tokens.
    page.evaluate("""() => {
      window.badFrames = []
      const panel = document.querySelector('.output')
      window.watchCode = new MutationObserver(() => {
        const code = panel.querySelector('pre code')
        const input = document.querySelector('.lab textarea').value.split('\\n').slice(1).join('\\n')
        if (!code?.querySelector('span') || code.textContent !== input) window.badFrames.push(input)
      })
      window.watchCode.observe(panel, {subtree:true,childList:true,characterData:true})
    }""")
    editor.press("End")
    editor.press_sequentially(" + 'gate'", delay=24)
    expect(code).to_have_text(prefix + " + 'gate'")
    assert not page.evaluate("() => {window.watchCode.disconnect(); return window.badFrames}")
    page.get_by_role("button", name="Light mode").click()
    light = code.evaluate(colors)
    assert len(light) >= 3 and dark != light, light
    page.get_by_label("RTL").check()
    expect(code).to_have_css("direction","ltr")
    expect(header).to_have_css("direction","rtl")
    header.get_by_role("button").click()
    assert page.evaluate("navigator.clipboard.readText()") == prefix + " + 'gate'"
    page.get_by_label("RTL").uncheck()
    page.get_by_role("button", name="Dark mode").click()
    editor.fill("~~~unknown\n" + prefix)
    expect(code).to_have_text(prefix)
    expect(code.locator("span")).to_have_count(0)
    editor.fill("~~~\n" + prefix)
    expect(header).to_have_count(0)

    body = prefix + "\n" + "console.log(gate)\n" * 7
    editor.fill(start + body + "~~~")
    page.locator(".lab select").select_option("350")
    page.get_by_role("button", name="Play", exact=True).click()
    page.wait_for_function("document.querySelector('progress').value >= 6")
    expect(header.get_by_role("button", name="Copy available")).to_be_visible()
    opened = code.evaluate(colors)
    assert len(opened) >= 3, opened
    code.evaluate("""el => {
      const token = el.querySelector('span').firstChild
      getSelection().setBaseAndExtent(token, 1, token, 4)
    }""")
    page.wait_for_function("document.querySelector('progress').value >= 9")
    assert page.evaluate("getSelection().toString()") == "ons"
    page.get_by_role("button",name="Pause",exact=True).click()
    count = int(page.locator("progress").get_attribute("value"))
    raw = (start+body)[:count*9][len(start):].removesuffix("\n")
    assert code.text_content() == raw
    header.get_by_role("button").click()
    assert page.evaluate("navigator.clipboard.readText()") == raw
    page.get_by_role("button",name="Cancel",exact=True).click()
    expect(header).to_have_count(1)
    assert code.text_content()==raw
    expect(mark.locator("pre span")).to_have_count(0)
    mode=page.get_by_label("Keep formatting on cancel")
    mode.uncheck()
    expect(header).to_have_count(0)
    expect(mark.locator("pre")).to_contain_text("~~~ts")
    mode.check()
    print("Open TS colors (dark, light, replay)",len(dark),len(light),len(opened))


def playground(page, base):
    def button(name):
        return page.get_by_role("button", name=name, exact=True)

    def click(name):
        button(name).click()

    def fits(width):
        page.set_viewport_size({"width":width,"height":860})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width

    page.goto(base)
    page.locator(".intro a[href='#play']").click()
    editor = page.get_by_role("textbox", name="Markdown")
    status = page.locator(".status")
    mark = page.locator(".output").first
    source = "## Gate ✈️\n\nمرحبا **B4**\n\n~~~js\nconst gate = 'B4'\n~~~"
    live_code(page, editor, mark)
    reply="مرحبا **B4**\n\n- item\n\n~~~js\n"+"let count = 1;\n"*20
    editor.fill(reply)
    page.locator(".lab select").select_option("115")
    click("Play")
    expect(mark.locator("pre code")).to_be_visible()
    click("Pause")
    mark.locator("p").evaluate("""el=>{
      const leaf=document.createTreeWalker(el,NodeFilter.SHOW_TEXT).nextNode()
      getSelection().setBaseAndExtent(leaf,5,leaf,0)
    }""")
    click("Cancel")
    expect(mark.locator("strong")).to_have_text("B4")
    expect(mark.locator("li")).to_have_count(1)
    assert page.evaluate("String(getSelection())")=="مرحبا"
    n=int(page.locator("progress").get_attribute("value"))
    page.locator(".lab section").nth(1).locator(".cap button").click()
    assert page.evaluate("navigator.clipboard.readText()")==reply[:9*n]
    toggle=page.get_by_label("Keep formatting on cancel")
    toggle.uncheck()
    expect(mark.locator("strong")).to_have_count(0)
    toggle.check()
    expect(mark.locator("strong")).to_have_text("B4")
    editor.fill("")
    expect(button("Play")).to_be_disabled()
    editor.fill("x"*4097)
    expect(page.get_by_role("alert")).to_contain_text("4,096")
    expect(editor).to_have_value("x"*4097)
    editor.fill("")
    page.evaluate("s=>navigator.clipboard.writeText(s)", source)
    editor.press("Control+v")
    expect(mark.locator("strong")).to_have_text("B4")
    page.locator(".lab select").select_option("350")
    button("Play").press("Enter")
    expect(status).to_have_text("Streaming")
    click("Pause")
    n = int(page.locator("progress").get_attribute("value"))
    page.wait_for_timeout(420)
    assert int(page.locator("progress").get_attribute("value")) == n
    click("Resume")
    click("Cancel")
    expect(status).to_have_text("Cancelled")
    expect(page.locator(".chunk bdi")).to_contain_text(" / ")
    prefix = mark.inner_text()
    page.wait_for_timeout(400)
    assert prefix and mark.inner_text() == prefix
    click("Compare with Streamdown")
    page.locator(".lab select").select_option("115")
    click("Replay")
    expect(status).to_have_text("Complete")
    expect(page.locator(".other [data-streamdown=code-block]")).to_be_visible()
    for pane in [mark, page.locator(".other")]:
        expect(pane.locator("pre")).to_contain_text("const gate")
        expect(pane.locator("p").first).to_contain_text("مرحبا B4")
    page.wait_for_function("""[...document.querySelectorAll('.lab .output')].every(p=>
      new Set([...p.querySelectorAll('pre span')].map(e=>getComputedStyle(e).color)).size>=3)""")
    mark.locator("button").first.click()
    assert page.evaluate("navigator.clipboard.readText()") == "const gate = 'B4'"
    page.get_by_label("Highlight",exact=True).uncheck()
    expect(mark.locator("pre span")).to_have_count(0)
    page.get_by_label("Copy controls").uncheck()
    expect(mark.locator("button")).to_have_count(0)
    page.get_by_label("Headless").check()
    expect(mark.locator(".markflow")).to_have_count(0)
    expect(page.get_by_label("Copy controls")).to_be_disabled()
    page.get_by_label("RTL").check()
    expect(editor).to_have_css("direction","rtl")
    expect(mark.locator("pre")).to_have_css("direction","ltr")
    editor.fill("~~~js\nconst x = 1")
    expect(page.locator("#input-note")).to_contain_text("Open block")
    editor.fill('![remote](https://invalid.example/image) <img src="https://invalid.example/a"> '
                '<script>window.injection=true</script> [unsafe](javascript:alert(1))\n\n~~~action\nconfirm\n~~~')
    expect(page.locator(".other")).to_contain_text("remote")
    expect(page.locator(".output :is(img,script,iframe,a[href^='javascript:'])")).to_have_count(0)
    assert not page.evaluate("window.injection")
    editor.fill(source)
    page.emulate_media(reduced_motion="reduce")
    click("Light mode")
    click("العربية")
    expect(editor).to_have_value(source)
    for width in [320,390,1360]:
        fits(width)
    click("تشغيل")
    expect(status).to_have_text("اكتمل")
    click("English")
    click("Dark mode")
    for width in [320,390,1360]:
        fits(width)
    page.locator(".lab a[href='#docs/stream']").click()
    expect(page.locator("#guide-title")).to_have_text("Streaming")
    page.locator(".snippet button").first.click()
    expect(page.locator(".snippet [role=status]").first).to_have_text("Copied")
    assert "applyInput" in page.evaluate("navigator.clipboard.readText()")
    page.locator("nav a[href='#play']").click()
    expect(editor).to_have_value(source)
    expect(status).to_have_text("Preview")
    fits(390)
    page.emulate_media(reduced_motion="no-preference")
    page.goto(base+"#play/rtl")
    expect(editor).to_have_value((Path(__file__).parent / "mixed-reply.md").read_text())
    expect(mark).to_have_css("direction", "rtl")
    for speed in ("115", "35"):
        page.locator(".lab select").select_option(speed)
        click("Play")
        expect(mark.locator("ul").first).to_be_visible()
        paragraph = mark.locator("p").first
        paragraph.click(click_count=3, position={"x":280,"y":12})
        selected = paragraph.inner_text()
        assert "src/chat.tsx" in selected and "v0.1.0" in selected
        assert page.evaluate("getSelection().toString().trim()") == selected
        expect(mark.locator("table")).to_be_visible()
        assert page.locator("progress").evaluate("e=>e.position<1")
        expect(status).to_have_text("Complete",timeout=8000)
        assert page.evaluate("getSelection().toString().trim()") == selected
        expect(mark.locator("ul ul li")).to_have_count(2)
        expect(mark.locator("blockquote code")).to_have_text("PORT=3000")
        expect(mark.locator("pre code")).to_have_text("npm run build -- --mode preview")
        for code in mark.locator("code").all():
            expect(code).to_have_css("direction","ltr")
        assert mark.evaluate("e=>e.scrollWidth<=e.clientWidth")
    editor.fill("Edited preset")
    page.locator("nav a[href='#play']").click()
    expect(editor).to_have_value(source)
    print("Playground lifecycle, real comparison, clipboard, safety, controls and layouts passed.")
