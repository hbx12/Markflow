app=$(mktemp -d)
npm pack ./packages/core ./packages/data ./packages/react --pack-destination "$app"
cd "$app"
pwd
npm init -y
npm install ./markflowjs-core-0.1.0.tgz ./markflowjs-data-0.1.0.tgz ./markflowjs-react-0.1.0.tgz react@19.3.1 react-dom@19.3.1
npm install -D vite@8.4.6
echo '<meta charset="UTF-8"><meta name="viewport" content="width=device-width"><div id="root"></div><script type="module" src="./main.jsx"></script>' > index.html
