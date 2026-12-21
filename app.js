(() => {
  "use strict";

  if (!window.__gob) {
    document.querySelector("#status").textContent =
      "The Gallery of Babel calculator failed to load.";
    return;
  }

  const { IO, WO, Ag, HO } = window.__gob;
  const galleries = { main: WO, pixel: Ag, grey: HO };

  const fileInput = document.querySelector("#file-input");
  const dropZone = document.querySelector("#drop-zone");
  const status = document.querySelector("#status");
  const result = document.querySelector("#result");
  const numberOutput = document.querySelector("#babel-number");
  const preview = document.querySelector("#preview");
  const copyButton = document.querySelector("#copy-button");
  const openButton = document.querySelector("#open-button");

  let currentNumber = "";
  let currentGallery = "main";

  function selectedGallery() {
    return document.querySelector('input[name="gallery"]:checked').value;
  }

  function setStatus(message = "") {
    status.textContent = message;
  }

  function fitImage(image, width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });

    if (!context) {
      throw new Error("This browser cannot process images.");
    }

    const scale = Math.min(width / image.width, height / image.height);
    const drawWidth = image.width * scale;
    const drawHeight = image.height * scale;
    const left = (width - drawWidth) / 2;
    const top = (height - drawHeight) / 2;

    context.fillStyle = "#000";
    context.fillRect(0, 0, width, height);
    context.drawImage(image, left, top, drawWidth, drawHeight);
    return context.getImageData(0, 0, width, height);
  }

  function matrixFromPixels(pixels, gallery) {
    const matrix = [];
    const shift = 8 - gallery.bitsPerValue;

    for (let row = 0; row < gallery.dims.height; row += 1) {
      const matrixRow = [];
      for (let column = 0; column < gallery.dims.width; column += 1) {
        const offset = (row * gallery.dims.width + column) * 4;
        const red = pixels.data[offset];
        const green = pixels.data[offset + 1];
        const blue = pixels.data[offset + 2];

        if (gallery.channels === 1) {
          const gray = Math.round(0.299 * red + 0.587 * green + 0.114 * blue);
          matrixRow.push([gray >> shift]);
        } else {
          matrixRow.push([
            red >> shift,
            green >> shift,
            blue >> shift,
          ]);
        }
      }
      matrix.push(matrixRow);
    }

    return matrix;
  }

  function drawPreview(pixels, gallery) {
    preview.width = gallery.dims.width;
    preview.height = gallery.dims.height;
    const context = preview.getContext("2d");
    context.putImageData(pixels, 0, 0);
  }

  function galleryUrl(galleryName, id) {
    if (galleryName === "pixel") {
      return `https://galleryofbabel.com/p/${id}`;
    }
    if (galleryName === "grey") {
      return `https://galleryofbabel.com/b/${id}`;
    }
    return "";
  }

  async function processFile(file) {
    if (!file || !file.type.startsWith("image/")) {
      setStatus("Please choose a valid image file.");
      return;
    }

    setStatus("Calculating...");
    result.hidden = true;

    try {
      const objectUrl = URL.createObjectURL(file);
      const image = await new Promise((resolve, reject) => {
        const loadedImage = new Image();
        loadedImage.onload = () => resolve(loadedImage);
        loadedImage.onerror = () => reject(new Error("The image could not be read."));
        loadedImage.src = objectUrl;
      });

      currentGallery = selectedGallery();
      const gallery = galleries[currentGallery];
      const pixels = fitImage(image, gallery.dims.width, gallery.dims.height);
      const matrix = matrixFromPixels(pixels, gallery);

      currentNumber = IO(matrix, gallery);
      numberOutput.textContent = currentNumber;
      drawPreview(pixels, gallery);

      const url = galleryUrl(currentGallery, currentNumber);
      openButton.hidden = !url;
      openButton.dataset.url = url;
      result.hidden = false;
      setStatus("");
      URL.revokeObjectURL(objectUrl);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not process this image.");
    }
  }

  dropZone.addEventListener("click", () => fileInput.click());
  dropZone.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      fileInput.click();
    }
  });

  fileInput.addEventListener("change", () => {
    processFile(fileInput.files[0]);
  });

  ["dragenter", "dragover"].forEach((eventName) => {
    dropZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropZone.classList.add("dragging");
    });
  });

  ["dragleave", "drop"].forEach((eventName) => {
    dropZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropZone.classList.remove("dragging");
    });
  });

  dropZone.addEventListener("drop", (event) => {
    processFile(event.dataTransfer.files[0]);
  });

  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(currentNumber);
      copyButton.textContent = "Copied";
      setTimeout(() => {
        copyButton.textContent = "Copy number";
      }, 1400);
    } catch {
      setStatus("Clipboard access was blocked. Select the number and copy it manually.");
    }
  });

  openButton.addEventListener("click", () => {
    window.open(openButton.dataset.url, "_blank", "noopener,noreferrer");
  });

  document.querySelectorAll('input[name="gallery"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      result.hidden = true;
      currentNumber = "";
      setStatus("");
    });
  });

  if (!IO || !WO || !Ag || !HO) {
    setStatus("The Gallery of Babel calculator failed to load.");
  }
})();
