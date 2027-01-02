"""Measure the same production entry with zero, one and five opt-in icons."""
import gzip
import json
import subprocess


def check_icons(app, copies):
    token = (copies / "icon-token.txt").read_text(encoding="utf8")
    assert token == ":icon[camera, كاميرا]:"
    (app/"icons.html").write_text((app/"index.html").read_text().replace("main.jsx","gallery.jsx"))
    (app/"gallery.jsx").write_text("""
import React from 'react'
import {createRoot} from 'react-dom/client'
import {Markflow} from '@markflowjs/react'
import {parseDocument} from '@markflowjs/core'
import {Icons} from './Icons.jsx'
import {Camera,createIconRenderer} from '@markflowjs/react/icons'
const doc = parseDocument(""" + json.dumps(token+" :icon[rocket, Fallback]:") + """)
createRoot(document.getElementById('root')).render(<><Icons/><div id="selected">
  <Markflow document={doc} renderIcon={createIconRenderer([Camera])}/>
</div></>)
""")
    (app/"typed-icons.mts").write_text("""
import {Camera, CloudUpload, createIconRenderer} from '@markflowjs/react/icons'
import {Markflow} from '@markflowjs/react'
import {parseDocument} from '@markflowjs/core'
import {createElement} from 'react'
createElement(Markflow, {document:parseDocument(''),renderIcon:createIconRenderer([Camera,CloudUpload])})
""")
    subprocess.run(["node","node_modules/typescript/bin/tsc","--noEmit","--strict",
                    "--module","nodenext","--target","es2022","typed-icons.mts"],cwd=app,check=True)
    entry = app/"main.jsx"
    original = entry.read_text(encoding="utf8")
    sizes = []
    for names in ["","Camera","Camera, CloudUpload, Heart, Rocket, Mail"]:
        source = original
        if names:
            source = ("import {createIconRenderer, "+names+"} from '@markflowjs/react/icons'\n" +
                      original.replace("<Markflow ", "<Markflow renderIcon={createIconRenderer(["+names+"])} "))
        entry.write_text(source, encoding="utf8")
        subprocess.run(["node","node_modules/vite/bin/vite.js","build","--logLevel","error"],cwd=app,check=True)
        chunks = [p.read_bytes() for p in (app/"dist/assets").glob("*.js")]
        raw = b"".join(chunks)
        assert (b"M13.997 4a2" in raw) == bool(names)
        assert (b"M12 15v5s3.03" in raw) == ("Rocket" in names)
        sizes.append(len(raw))
        print("Vite production JS (raw, gzip)",names or "default",len(raw),sum(len(gzip.compress(c)) for c in chunks))
    assert sizes[0] < sizes[1] < sizes[2] < sizes[0]+10000, sizes
    entry.write_text(original,encoding="utf8")
