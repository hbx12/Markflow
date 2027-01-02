"""Browser checks shared by the full site journey and the guides-only run."""
from pathlib import Path
from playwright.sync_api import expect

root = Path(__file__).parent / "docs"


def guides(page, base, output=None):
    def copy(control):
        control.click()
        expect(page.get_by_role("status").filter(has_text="Copied")).to_have_count(1)
        return page.evaluate("navigator.clipboard.readText()")

    def check_file(name, value):
        if name != "Terminal":
            assert name == Path(name).name and (root/"samples"/name).is_file()
            expected = (root/"samples"/name).read_text().rstrip("\n")
            assert value == expected, name
            if output:
                (output/name).write_text(value+"\n")

    def go(slug):
        page.goto(base+"#docs/"+slug)
        expect(page.locator("#guide-title")).to_have_text(title(slug))
        expect(page.locator(".outline")).to_have_count(1)
        expect(page.locator(".compact-outline")).to_have_count(1)

    def title(slug):
        return (root/lang/(slug+".md")).read_text().splitlines()[0][2:]

    lang = "en"
    page.set_viewport_size({"width":1360,"height":800})
    search = page.get_by_role("searchbox")
    expect(search).to_be_visible()
    page.keyboard.press("Control+k")
    expect(search).to_be_focused()
    search.fill("UTF-16")
    expect(page.locator("#guide-links [data-chosen=true]")).to_have_count(1)
    search.press("ArrowDown")
    selected = page.locator("#guide-links [data-chosen=true]").get_attribute("href")
    expect(search).to_have_attribute("aria-describedby","guide-results")
    expect(page.locator("#guide-results")).to_contain_text(title(selected.split("/")[-1]))
    search.press("Enter")
    expect(page).to_have_url(base+selected)
    expect(page.locator("#guide-title")).to_be_focused()
    page.keyboard.press("/")
    expect(search).to_be_focused()
    search.fill("no-match-8124")
    expect(page.locator("#guide-links a")).to_have_count(0)
    search.press("Escape")
    expect(search).to_have_value("")
    search.fill("Headless")
    page.locator("#guide-links").get_by_role("link",name="Renderer & Headless").click()
    expect(page.locator("article")).to_contain_text("renderBlock")
    page.locator('#guide-links a[href="#docs/start"]').click()
    expect(page.locator(".snippet")).to_have_count(6)
    assert page.locator(".snippet code").first.text_content().strip() == "npm install @markflowjs/core @markflowjs/react"
    expect(page.locator(".live-doc strong")).to_have_text("بالعالم")
    switch = page.locator(".guide-paths")
    switch.locator("[href='#docs/vanilla']").press("Enter")
    expect(page.locator("#guide-title")).to_have_text(title("vanilla"))
    expect(switch.locator("[aria-current]")).to_have_text("Vanilla JS / TS")
    switch.locator("[href='#docs/hosts']").click()
    expect(page.locator("#guide-title")).to_have_text(title("hosts"))
    switch.locator("[href='#docs/start']").click()
    expect(page.locator("#guide-title")).to_have_text(title("start"))
    for i, snippet in enumerate(page.locator(".snippet").all()):
        control = snippet.get_by_role("button")
        control.click()
        expect(snippet.get_by_role("status")).to_have_text("Copied")
        text = page.evaluate("navigator.clipboard.readText()")
        assert text == snippet.locator("code").text_content().rstrip("\n")
        check_file(snippet.locator("bdi").inner_text(),text)
        if output:
            (output/str(i)).write_text(text)
    page.locator(".outline a").nth(1).click()
    expect(page).to_have_url(base+"#docs/start/render")
    expect(page.locator("#topic-render")).to_be_focused()
    page.locator(".neighbors a").last.click()
    expect(page.locator("#guide-title")).to_have_text(title("chat"))
    check_file("chat.jsx",copy(page.locator(".snippet button")))
    page_text = page.locator(".copy-page")
    page_text.click()
    expect(page_text).to_have_text("Copied")
    body = page.evaluate("navigator.clipboard.readText()")
    assert body.startswith("# Build a mini chat") and "{{sample:" not in body
    assert (root/"samples/chat.jsx").read_text() in body
    page.locator(".neighbors a").first.click()
    expect(page.locator("#guide-title")).to_have_text(title("start"))
    go("highlight")
    expect(page.locator("article .snippet pre span").first).to_be_visible()
    expect(page.locator("article")).to_contain_text("@markflowjs/react/highlight")

    for lang, width in [("en",1360),("ar",320)]:
        if lang=="ar":
            page.locator(".tools button").first.click()
            page.locator(".tools button").last.click()
            expect(page.locator("html")).to_have_attribute("dir","rtl")
        page.set_viewport_size({"width":width,"height":830})
        for path in sorted((root/lang).glob("*.md")):
            go(path.stem)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), path
            assert page.locator("article pre").evaluate_all(
                "nodes=>nodes.every(el=>getComputedStyle(el).direction==='ltr')"),path
            assert page.locator(".outline a").count()==path.read_text().count("\n## "),path
            assert '{{sample:' not in page.locator("article").inner_text()
            for link in page.locator("article a").evaluate_all("els=>els.map(e=>e.href)"):
                assert link == base+"lucide-license.txt" or link.startswith(base+"#") or link in {
                    "https://developercertificate.org/", "https://www.apache.org/licenses/LICENSE-2.0"}, link
            if lang=="en" and path.stem not in ("chat","start"):
                for snippet in page.locator(".snippet").all():
                    name = snippet.locator("bdi").inner_text()
                    if name.endswith((".mjs",".jsx",".css",".md",".mts",".svelte",".sh")):
                        snippet.get_by_role("button").click()
                        expect(snippet.get_by_role("status")).to_have_text("Copied")
                        check_file(name,page.evaluate("navigator.clipboard.readText()"))
            if lang=="ar" and path.stem=="vanilla":
                page_text.click()
                expect(page_text).to_have_text("تم النسخ")
                text = page.evaluate("navigator.clipboard.readText()")
                assert text.startswith("# "+title("vanilla")) and "target.replaceChildren" in text
                expect(page.locator(".guide-paths [aria-current]")).to_have_text("Vanilla JS / TS")
            if path.stem=="icons":
                expect(page.locator(".glyph-grid button")).to_have_count(24)
                field = page.locator(".glyph-search input")
                field.fill("كاميرا" if lang=="ar" else "camera")
                page.locator(".glyph-grid button").filter(has_text="camera").first.press("Enter")
                expect(page.locator(".glyph-canvas svg")).to_be_visible()
                page.locator(".glyph-options button").nth(2).press("Enter")
                expect(page.locator(".glyph-canvas svg")).to_have_css("width","64px")
                page.locator(".glyph-options button").last.press("Enter")
                expect(page.locator(".glyph-options button").last).to_have_attribute("aria-pressed","true")
                page.locator(".glyph-mode button").last.press("Enter")
                expect(page.locator(".glyph-mode [role=status]")).to_have_text("تم النسخ" if lang=="ar" else "Copied")
                token = page.evaluate("navigator.clipboard.readText()")
                assert token == (":icon[camera, كاميرا]:" if lang=="ar" else ":icon[camera, camera]:")
                if output:
                    (output/"icon-token.txt").write_text(token,encoding="utf8")
                page.locator(".glyph-mode button").nth(1).click()
                expect(page.locator(".glyphs figure svg")).to_have_count(2)
                page.locator(".glyph-mode button").nth(2).click()
                expect(page.locator(".glyph-source")).to_contain_text("createIconRenderer([Camera])")
                field.fill("no-match-8124")
                expect(page.locator(".glyph-grid button")).to_have_count(0)
                field.fill("")
                page.locator(".glyph-search select").select_option("0")
                page.locator(".glyph-pager button").last.press("Enter")
                expect(page.locator(".glyph-pager span")).to_contain_text("25–")
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            if path.stem=="diagram":
                expect(page.locator(".live-doc figure")).to_be_visible()
            if path.stem=="formats":
                expect(page.locator(".live-doc td").last).to_have_text("A|B")
            if path.stem=="core":
                page_text.click()
                expect(page_text).to_have_text("Copied" if lang=="en" else "تم النسخ")
                text = page.evaluate("navigator.clipboard.readText()")
                assert text.startswith("# "+title("core")) and "export function applyInput" in text
                assert "{{types:" not in text and "{#apply}" not in text
    page.set_viewport_size({"width":390,"height":840})
    page.locator(".browse").click()
    page.locator('#guide-links a[href="#docs/chat"]').click()
    expect(page.locator("#guide-title")).to_have_text(title("chat"))
    page.locator(".compact-outline summary").click()
    page.locator(".compact-outline a").last.click()
    expect(page).to_have_url(base+"#docs/chat/transport")
    expect(page.locator(".compact-outline")).not_to_have_attribute("open","")
    page.reload()
    expect(page.locator("#topic-transport")).to_be_focused()
    search.fill("المؤقّت")
    expect(page.locator('#guide-links a[href="#docs/chat"]')).to_be_visible()
    search.press("Escape")
    page.locator(".tools button").first.click()
    page.locator(".tools button").last.click()
    expect(page.locator("html")).to_have_attribute("dir","ltr")
    page.set_viewport_size({"width":1360,"height":800})
    print("28 guides × 2 locales, navigation, search, clipboard and live examples passed")
