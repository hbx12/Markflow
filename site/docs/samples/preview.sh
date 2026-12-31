set -eu
app=$(mktemp -d)
cd "$app"
pwd
npm init -y
npm install --ignore-scripts --save-exact @markflowjs/core@0.2.0 @markflowjs/data@0.2.0 @markflowjs/react@0.2.0 react@19.3.1 react-dom@19.3.1
npm ls @markflowjs/core
npm install -D vite@8.4.6
echo '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><div id="root"></div><script type="module" src="./Preview.jsx"></script>' > index.html
