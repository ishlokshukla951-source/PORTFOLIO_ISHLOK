const cutoutCache = new Map<string, string>();

interface CutoutOptions {
  maxDimension?: number;
  colorTolerance?: number;
  maxChannel?: number;
  feather?: number;
  /** Optional relative ellipse center/radii where flood fill cannot remove pixels (protects dark clothes) */
  protectEllipse?: { cx: number; cy: number; rx: number; ry: number };
}

/**
 * Removes a uniform dark outer backdrop from a rendered studio image using
 * an edge-seeded BFS flood fill so dark foreground clothing (like a black hoodie)
 * stays completely opaque while exterior space becomes transparent.
 */
export function createTransparentCutout(
  src: string,
  options: CutoutOptions = {}
): Promise<string> {
  const {
    maxDimension = 860,
    colorTolerance = 22,
    maxChannel = 34,
    feather = 1,
    protectEllipse,
  } = options;

  const cacheKey = `${src}:${maxDimension}:${colorTolerance}:${maxChannel}:${protectEllipse ? 'p' : 'n'}`;
  const cached = cutoutCache.get(cacheKey);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        // Average exterior color sampled from upper corners and top edge
        const samplePoints = [
          [2, 2],
          [w - 3, 2],
          [Math.floor(w / 2), 2],
          [2, Math.floor(h * 0.25)],
          [w - 3, Math.floor(h * 0.25)],
        ];
        let br = 0;
        let bg = 0;
        let bb = 0;
        for (const [sx, sy] of samplePoints) {
          const i = (sy * w + sx) * 4;
          br += data[i];
          bg += data[i + 1];
          bb += data[i + 2];
        }
        br /= samplePoints.length;
        bg /= samplePoints.length;
        bb /= samplePoints.length;

        const total = w * h;
        const visited = new Uint8Array(total);
        const isBg = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        const matchesBg = (idx: number): boolean => {
          const cx = idx % w;
          const cy = (idx - cx) / w;
          if (protectEllipse) {
            const nx = (cx / w - protectEllipse.cx) / protectEllipse.rx;
            const ny = (cy / h - protectEllipse.cy) / protectEllipse.ry;
            if (nx * nx + ny * ny <= 1) return false;
          }
          const p = idx * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          const maxC = Math.max(r, g, b);
          if (maxC > maxChannel) return false;
          const dr = r - br;
          const dg = g - bg;
          const db = b - bb;
          const dist = Math.sqrt(dr * dr + dg * dg + db * db);
          return dist <= colorTolerance;
        };

        const seed = (x: number, y: number) => {
          const idx = y * w + x;
          if (visited[idx]) return;
          visited[idx] = 1;
          if (matchesBg(idx)) {
            isBg[idx] = 1;
            queue[tail++] = idx;
          }
        };

        for (let x = 0; x < w; x++) {
          seed(x, 0);
          seed(x, h - 1);
        }
        for (let y = 1; y < h - 1; y++) {
          seed(0, y);
          seed(w - 1, y);
        }

        while (head < tail) {
          const curr = queue[head++];
          const cx = curr % w;
          const cy = (curr - cx) / w;

          if (cx > 0) {
            const n = curr - 1;
            if (!visited[n]) {
              visited[n] = 1;
              if (matchesBg(n)) {
                isBg[n] = 1;
                queue[tail++] = n;
              }
            }
          }
          if (cx < w - 1) {
            const n = curr + 1;
            if (!visited[n]) {
              visited[n] = 1;
              if (matchesBg(n)) {
                isBg[n] = 1;
                queue[tail++] = n;
              }
            }
          }
          if (cy > 0) {
            const n = curr - w;
            if (!visited[n]) {
              visited[n] = 1;
              if (matchesBg(n)) {
                isBg[n] = 1;
                queue[tail++] = n;
              }
            }
          }
          if (cy < h - 1) {
            const n = curr + w;
            if (!visited[n]) {
              visited[n] = 1;
              if (matchesBg(n)) {
                isBg[n] = 1;
                queue[tail++] = n;
              }
            }
          }
        }

        // Apply alpha mask
        for (let i = 0; i < total; i++) {
          if (isBg[i]) {
            data[i * 4 + 3] = 0;
          }
        }

        // Soft 1px feather pass along cutout edges
        if (feather > 0) {
          for (let y = 1; y < h - 1; y++) {
            for (let x = 1; x < w - 1; x++) {
              const i = y * w + x;
              if (isBg[i]) continue;
              let bgNeighbors = 0;
              if (isBg[i - 1]) bgNeighbors++;
              if (isBg[i + 1]) bgNeighbors++;
              if (isBg[i - w]) bgNeighbors++;
              if (isBg[i + w]) bgNeighbors++;
              if (bgNeighbors > 0) {
                const p = i * 4;
                const factor = bgNeighbors >= 3 ? 0.25 : bgNeighbors === 2 ? 0.5 : 0.72;
                data[p + 3] = Math.round(data[p + 3] * factor);
              }
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);
        const result = canvas.toDataURL('image/png');
        cutoutCache.set(cacheKey, result);
        resolve(result);
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}
