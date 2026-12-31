# Getting started with React

Markflow 0.2.0 · npm · TypeScript and runnable examples · [Reference](index.md)

Render a bilingual message with Node.js 24, npm 11 and a POSIX shell. No checkout required.

## Install from npm

Use Bash, Git Bash or WSL for these commands. Run the block in the current shell so the directory change persists. If you run it as a script, change into the printed folder afterward. The React package requires the exact Core peer `0.2.0` and React `^18.3.1 || ^19.0.0`. The example uses React 19. The starter uses React DOM for the browser.

Stay in the printed temporary directory. Data is optional and included for later tutorials.

**setup.sh**

~~~~sh
app=$(mktemp -d)
cd "$app"
pwd
npm init -y
npm install --save-exact @markflowjs/core@0.2.0 @markflowjs/data@0.2.0 @markflowjs/react@0.2.0 react@19.3.1 react-dom@19.3.1
npm install -D vite@8.4.6
echo '<meta charset="UTF-8"><meta name="viewport" content="width=device-width"><div id="root"></div><script type="module" src="./main.jsx"></script>' > index.html
~~~~

Expect index.html and node_modules. Run `npm ls @markflowjs/core` to verify the renderer shares Core 0.2.0.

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
