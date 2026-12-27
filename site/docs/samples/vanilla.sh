app=$(mktemp -d)
npm pack ./packages/core ./packages/data --pack-destination "$app"
cd "$app"
pwd
npm init -y
npm install ./markflowjs-core-0.1.0.tgz ./markflowjs-data-0.1.0.tgz
npm install -D vite@8.4.6 typescript@5.9.3
echo '<!doctype html><html lang="en"><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><title>Local stream</title><main></main><script type="module" src="./vanilla.mjs"></script></html>' > index.html
