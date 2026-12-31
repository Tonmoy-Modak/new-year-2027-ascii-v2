import { CONFIG } from "./config";

const MEDIAPIPE_URLS = [
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs",
  "https://unpkg.com/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs"
];
const WASM_ROOT = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite";

let segmenterPromise = null;

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function loadImageElement(source) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    const isBlob = source instanceof Blob;
    const url = isBlob ? URL.createObjectURL(source) : source;
    img.onload = () => {
      if (isBlob) URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      if (isBlob) URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

async function getSegmenter() {
  if (segmenterPromise) return segmenterPromise;

  segmenterPromise = (async () => {
    let visionMod = null;
    for (const url of MEDIAPIPE_URLS) {
      try {
        visionMod = await import(/* @vite-ignore */ url);
        if (visionMod?.FilesetResolver && visionMod?.ImageSegmenter) break;
      } catch {
        visionMod = null;
      }
    }
    if (!visionMod) return null;

    const fileset = await visionMod.FilesetResolver.forVisionTasks(WASM_ROOT);
    return visionMod.ImageSegmenter.createFromOptions(fileset, {
      baseOptions: {
        modelAssetPath: MODEL_URL,
        delegate: "GPU"
      },
      runningMode: "IMAGE",
      outputCategoryMask: false,
      outputConfidenceMasks: true
    });
  })().catch(() => null);

  return segmenterPromise;
}

function measureCoverage(alphaData) {
  let active = 0;
  const total = alphaData.length / 4;
  for (let i = 3; i < alphaData.length; i += 4) {
    if (alphaData[i] > 40) active++;
  }
  return total > 0 ? active / total : 0;
}

function applyMaskToCanvas(img, maskFloat32, maskW, maskH) {
  const maxDim = 1080;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));

  const srcCanvas = document.createElement("canvas");
  srcCanvas.width = w;
  srcCanvas.height = h;
  const sctx = srcCanvas.getContext("2d");
  sctx.drawImage(img, 0, 0, w, h);
  const srcData = sctx.getImageData(0, 0, w, h);
  const px = srcData.data;

  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = maskW;
  maskCanvas.height = maskH;
  const mctx = maskCanvas.getContext("2d");
  const mImg = mctx.createImageData(maskW, maskH);

  for (let i = 0; i < maskW * maskH; i++) {
    const conf = maskFloat32[i] ?? 0;
    const alpha = smoothstep(0.32, 0.72, conf);
    const o = i * 4;
    mImg.data[o] = 255;
    mImg.data[o + 1] = 255;
    mImg.data[o + 2] = 255;
    mImg.data[o + 3] = Math.round(alpha * 255);
  }
  mctx.putImageData(mImg, 0, 0);

  const scaledMask = document.createElement("canvas");
  scaledMask.width = w;
  scaledMask.height = h;
  const smctx = scaledMask.getContext("2d");
  smctx.filter = "blur(2.2px)";
  smctx.drawImage(maskCanvas, 0, 0, w, h);
  const smData = smctx.getImageData(0, 0, w, h).data;

  for (let i = 0; i < w * h; i++) {
    const o = i * 4;
    const mAlpha = smData[o + 3] / 255;
    const baseAlpha = px[o + 3] / 255;
    const finalAlpha = mAlpha * baseAlpha;
    px[o + 3] = Math.round(finalAlpha * 255);

    // Subtle edge de-spill so bright backdrop halos don't bleed into ASCII
    if (finalAlpha > 0.05 && finalAlpha < 0.75) {
      const lift = 0.88 + 0.12 * finalAlpha;
      px[o] = Math.min(255, Math.round(px[o] * lift));
      px[o + 1] = Math.min(255, Math.round(px[o + 1] * lift));
      px[o + 2] = Math.min(255, Math.round(px[o + 2] * lift));
    }
  }

  sctx.putImageData(srcData, 0, 0);
  return {
    dataUrl: srcCanvas.toDataURL("image/png"),
    coverage: measureCoverage(px)
  };
}

function smartBackdropSuppress(img) {
  const maxDim = 960;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let count = 0;

  for (let x = 0; x < w; x += 2) {
    const top = x * 4;
    const bot = ((h - 1) * w + x) * 4;
    rSum += d[top] + d[bot];
    gSum += d[top + 1] + d[bot + 1];
    bSum += d[top + 2] + d[bot + 2];
    count += 2;
  }
  for (let y = 0; y < h; y += 2) {
    const left = y * w * 4;
    const right = (y * w + (w - 1)) * 4;
    rSum += d[left] + d[right];
    gSum += d[left + 1] + d[right + 1];
    bSum += d[left + 2] + d[right + 2];
    count += 2;
  }

  const bgR = rSum / Math.max(1, count);
  const bgG = gSum / Math.max(1, count);
  const bgB = bSum / Math.max(1, count);

  for (let y = 0; y < h; y++) {
    const ny = (y / h - 0.5) * 2;
    for (let x = 0; x < w; x++) {
      const nx = (x / w - 0.5) * 2;
      const idx = (y * w + x) * 4;
      const dist = Math.hypot(nx * 1.02, (ny - 0.03) * 0.88);
      const colorDist = Math.hypot(d[idx] - bgR, d[idx + 1] - bgG, d[idx + 2] - bgB);

      let factor = 1;
      if (dist > 0.96) {
        factor = 0;
      } else if (dist > 0.62 && colorDist < 74) {
        factor = 1 - smoothstep(0.62, 0.86, dist);
      } else if (dist > 0.74) {
        factor = 1 - smoothstep(0.74, 0.98, dist);
      }

      d[idx + 3] = Math.round(d[idx + 3] * factor);
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return {
    dataUrl: canvas.toDataURL("image/png"),
    coverage: measureCoverage(d)
  };
}

export async function removePhotoBackground(fileOrImg, onStatus) {
  const baseImg =
    fileOrImg instanceof HTMLImageElement
      ? fileOrImg
      : await loadImageElement(fileOrImg);

  try {
    onStatus?.("Segmenting subject...");
    const segmenter = await getSegmenter();
    if (segmenter) {
      const result = segmenter.segment(baseImg);
      const mask = result?.confidenceMasks?.[0];
      if (mask) {
        const floatData = mask.getAsFloat32Array();
        const { dataUrl, coverage } = applyMaskToCanvas(
          baseImg,
          floatData,
          mask.width,
          mask.height
        );
        mask.close();

        // Guard against bad/empty masks clipping the entire portrait
        if (coverage > 0.06 && coverage < 0.94) {
          const out = await loadImageElement(dataUrl);
          return { image: out, mode: "ai", coverage };
        }
      }
    }
  } catch (err) {
    console.warn("MediaPipe fallback:", err);
  }

  onStatus?.("Applying smart backdrop suppression...");
  const { dataUrl, coverage } = smartBackdropSuppress(baseImg);
  const suppressedImg = await loadImageElement(dataUrl);
  return {
    image: suppressedImg,
    mode: "suppressed",
    coverage: coverage || CONFIG.portrait.minAlpha
  };
}