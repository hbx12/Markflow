# Getting started with React

Render a bilingual message in a clean React application. You need an authorized local checkout, a POSIX shell, Node.js 24 and npm 11. Allow npm to resolve third-party packages or use a warm cache.

## Install local archives {#install}

Use Bash, Git Bash or WSL for these commands. Run the block in the current shell so the directory change persists. If you run it as a script, change into the printed folder afterward. The React package requires the exact Core peer `0.0.0` and React 19. The starter uses React DOM for the browser.

Run this from the checkout root. Keep the printed temporary directory and stay there for the remaining steps. The three Markflow packages come from this checkout. Data is included for later tutorials and can be omitted for a basic React app.

{{sample:setup.sh}}

Expect three local 0.0.0 archives, an index.html and a node_modules directory. Keep Core and React from the same build. Do not install a registry package by a similar name.

## First render {#render}

Save the following as **main.jsx** next to index.html. The theme import is scoped to the Markflow wrapper.

{{sample:main.jsx}}

## Verify in the browser {#verify}

Start Vite and open the local URL it prints. Stop the server with Ctrl+C before replacing the entry for the next guide.

{{run:npx vite}}

You should see **Hello Markflow** above a right-to-left paragraph with the last word bold. This page renders that same document below.

{{preview:hello}}

If the page is empty, confirm the file is named main.jsx and check [troubleshooting](#docs/faq). Continue to [mini chat](#docs/chat).
