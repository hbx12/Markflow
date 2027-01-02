# Getting started with React

Markflow · npm 0.2.0 · source 0.3.0 · TypeScript and runnable examples · [Reference](index.md)

Run this command in your existing React app.

## Install from npm

**Terminal**

~~~~sh
npm install @markflowjs/core @markflowjs/react
~~~~

Alternatively, run the latest npm CLI through npx to perform the same installation. Markflow has no CLI.

**Terminal**

~~~~sh
npx npm@latest install @markflowjs/core @markflowjs/react
~~~~

Data is optional for rendering messages. Starting from scratch? [Create a sample app](start.md#reproduce-the-examples-with-pinned-versions), then return to the first render.

## First render

In Vite, replace the contents of your **main.jsx** entry with this example. The theme import is scoped to the Markflow wrapper.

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

## Upgrade an existing app

Upgrade Core and the renderer together. If your app uses Data, append `@markflowjs/data@latest`.

**Terminal**

~~~~sh
npm install @markflowjs/core@latest @markflowjs/react@latest
~~~~

## Reproduce the examples with pinned versions

For a separate demo, run these commands in Bash, Git Bash or WSL with Node 24 and npm 11. Stay in the printed temporary directory. The script includes Data for later tutorials.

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

Check for one shared Core with `npm ls @markflowjs/core`, then continue to [first render](start.md#first-render).
