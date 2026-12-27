# Getting started with React

Markflow 0.0.0 · Local development snapshot · Unpublished · [Reference](index.md)

Render a bilingual message in a clean React application. You need an authorized local checkout, a POSIX shell, Node.js 24 and npm 11. Allow npm to resolve third-party packages or use a warm cache.

## Install local archives

Use Bash, Git Bash or WSL for these commands. Run the block in the current shell so the directory change persists. If you run it as a script, change into the printed folder afterward. The React package requires the exact Core peer `0.0.0` and React 19. The starter uses React DOM for the browser.

Run this from the checkout root. Keep the printed temporary directory and stay there for the remaining steps. The three Markflow packages come from this checkout. Data is included for later tutorials and can be omitted for a basic React app.

**setup.sh**

~~~~sh
app=$(mktemp -d)
npm pack ./packages/core ./packages/data ./packages/react --pack-destination "$app"
cd "$app"
pwd
npm init -y
npm install ./markflowjs-core-0.0.0.tgz ./markflowjs-data-0.0.0.tgz ./markflowjs-react-0.0.0.tgz react@19.3.1 react-dom@19.3.1
npm install -D vite@8.4.6
echo '<meta charset="UTF-8"><meta name="viewport" content="width=device-width"><div id="root"></div><script type="module" src="./main.jsx"></script>' > index.html
~~~~

Expect three local 0.0.0 archives, an index.html and a node_modules directory. Keep Core and React from the same build. Do not install a registry package by a similar name.

## First render

Save the following as **main.jsx** next to index.html. The theme import is scoped to the Markflow wrapper.

**main.jsx**

~~~~jsx
import React from 'react'
import { createRoot } from 'react-dom/client'
import { parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import '@markflowjs/react/theme.css'

const doc = parseDocument('## Hello Markflow\n\nمرحبًا **بالعالم**')
createRoot(document.getElementById('root')).render(
  <Markflow document={doc} />
)
~~~~

## Verify in the browser

Start Vite and open the local URL it prints. Stop the server with Ctrl+C before replacing the entry for the next guide.

**Terminal**

~~~~sh
npx vite
~~~~

You should see **Hello Markflow** above a right-to-left paragraph with the last word bold. This page renders that same document below.

## Hello Markflow

مرحبًا **بالعالم**

If the page is empty, confirm the file is named main.jsx and check [troubleshooting](faq.md). Continue to [mini chat](chat.md).
