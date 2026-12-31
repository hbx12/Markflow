set -eu
app=$(mktemp -d)
cd "$app"
pwd
npm init -y
npm install --ignore-scripts --save-exact @markflowjs/core@0.2.0
npm install -D vite@8.4.6
echo '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><main></main><script type="module" src="./reply.mjs"></script>' > index.html
