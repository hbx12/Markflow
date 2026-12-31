set -eu
app=$(mktemp -d)
npm pack ./packages/core --ignore-scripts --pack-destination "$app"
cd "$app"
pwd
npm init -y
npm install --ignore-scripts ./markflowjs-core-0.2.0-rc.0.tgz
npm install -D vite@8.4.6
echo '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><main></main><script type="module" src="./reply.mjs"></script>' > index.html
