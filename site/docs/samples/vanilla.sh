app=$(mktemp -d)
cd "$app"
pwd
npm init -y
npm install --save-exact @markflowjs/core@0.1.0 @markflowjs/data@0.1.0
npm install -D vite@8.4.6 typescript@5.9.3
echo '<!doctype html><html lang="en"><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><title>Local stream</title><main></main><script type="module" src="./vanilla.mjs"></script></html>' > index.html
