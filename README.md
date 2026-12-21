# Gallery of Babel Image Finder

A browser-only tool for [galleryofbabel.com](https://galleryofbabel.com) that uploads an image and calculates its exact exhibit number.

## Run

Serve this folder with any static web server, then open `index.html`.

```powershell
node -e "require('http').createServer((q,r)=>require('fs').createReadStream(q.url==='/'?'index.html':q.url.slice(1)).pipe(r)).listen(8000)"
```

Visit `http://localhost:8000`.
