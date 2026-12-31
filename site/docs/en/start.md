# Getting started with React

Run this command in your existing React app.

## Install from npm {#install}

{{run:npm install @markflowjs/core @markflowjs/react}}

Alternatively, run the latest npm CLI through npx to perform the same installation. Markflow has no CLI.

{{run:npx npm@latest install @markflowjs/core @markflowjs/react}}

Data is optional for rendering messages. Starting from scratch? [Create a sample app](#docs/start/reproduce), then return to the first render.

## First render {#render}

In Vite, replace the contents of your **main.jsx** entry with this example. The theme import is scoped to the Markflow wrapper.

{{sample:main.jsx}}

## Verify in the browser {#verify}

Start Vite and open the local URL it prints. Stop the server with Ctrl+C before replacing the entry for the next guide.

{{run:npx vite}}

You should see **Hello Markflow** above a right-to-left paragraph with the last word bold. This page renders that same document below.

{{preview:hello}}

If the page is empty, confirm the file is named main.jsx and check [troubleshooting](#docs/faq). Continue to [mini chat](#docs/chat).

## Upgrade an existing app {#upgrade}

Upgrade Core and the renderer together. If your app uses Data, append `@markflowjs/data@latest`.

{{run:npm install @markflowjs/core@latest @markflowjs/react@latest}}

## Reproduce the examples with pinned versions {#reproduce}

For a separate demo, run these commands in Bash, Git Bash or WSL with Node 24 and npm 11. Stay in the printed temporary directory. The script includes Data for later tutorials.

{{sample:setup.sh}}

Check for one shared Core with `npm ls @markflowjs/core`, then continue to [first render](#docs/start/render).
