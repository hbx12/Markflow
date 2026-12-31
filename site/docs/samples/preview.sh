set -eu
app=$(mktemp -d)
npm pack ./packages/core ./packages/data ./packages/react --ignore-scripts --pack-destination "$app"
cd "$app"
pwd
npm init -y
npm install --ignore-scripts ./markflowjs-core-0.2.0-rc.0.tgz ./markflowjs-data-0.2.0-rc.0.tgz ./markflowjs-react-0.2.0-rc.0.tgz react@19.3.1 react-dom@19.3.1
npm ls @markflowjs/core
npm install -D vite@8.4.6
echo '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><div id="root"></div><script type="module" src="./Preview.jsx"></script>' > index.html
