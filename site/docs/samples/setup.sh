app=$(mktemp -d)
cd "$app"
pwd
npm init -y
npm install --save-exact @markflowjs/core@0.1.0 @markflowjs/data@0.1.0 @markflowjs/react@0.1.0 react@19.3.1 react-dom@19.3.1
npm install -D vite@8.4.6
echo '<meta charset="UTF-8"><meta name="viewport" content="width=device-width"><div id="root"></div><script type="module" src="./main.jsx"></script>' > index.html
