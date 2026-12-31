# Getting started with React

Render a bilingual message with Node.js 24, npm 11 and a POSIX shell. No checkout required.

## Install from npm {#install}

Use Bash, Git Bash or WSL for these commands. Run the block in the current shell so the directory change persists. If you run it as a script, change into the printed folder afterward. The React package requires the exact Core peer `0.2.0` and React `^18.3.1 || ^19.0.0`. The example uses React 19. The starter uses React DOM for the browser.

Stay in the printed temporary directory. Data is optional and included for later tutorials.

{{sample:setup.sh}}

Expect index.html and node_modules. Run `npm ls @markflowjs/core` to verify the renderer shares Core 0.2.0.

## First render {#render}

Save the following as **main.jsx** next to index.html. The theme import is scoped to the Markflow wrapper.

{{sample:main.jsx}}

## Verify in the browser {#verify}

Start Vite and open the local URL it prints. Stop the server with Ctrl+C before replacing the entry for the next guide.

{{run:npx vite}}

You should see **Hello Markflow** above a right-to-left paragraph with the last word bold. This page renders that same document below.

{{preview:hello}}

If the page is empty, confirm the file is named main.jsx and check [troubleshooting](#docs/faq). Continue to [mini chat](#docs/chat).
