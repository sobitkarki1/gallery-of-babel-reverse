# Babel Image Finder

A browser-only tool that uploads an image and calculates its exact Gallery of Babel exhibit number.

## Run

Serve this folder with any static web server, then open `index.html`.

```powershell
node -e "require('http').createServer((q,r)=>require('fs').createReadStream(q.url==='/'?'index.html':q.url.slice(1)).pipe(r)).listen(8000)"
```

Visit `http://localhost:8000`.
