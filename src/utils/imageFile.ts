const MAX_RAW_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_IMAGE_DATA_URL_LENGTH = 350_000;
const MAX_DIMENSION_PX = 480;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('No se pudo leer el archivo de imagen.'));
      }
    };
    reader.onerror = () => reject(new Error('No se pudo leer el archivo de imagen.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('No se pudo procesar la imagen seleccionada.'));
    img.src = src;
  });
}

function encodeCanvas(
  canvas: HTMLCanvasElement,
  quality: number,
): string {
  const webp = canvas.toDataURL('image/webp', quality);
  if (webp.startsWith('data:image/webp')) {
    return webp;
  }
  return canvas.toDataURL('image/jpeg', quality);
}

/**
 * Validates a user-selected image file and converts it into a compact
 * `data:image/...` string safe for Cloud Firestore documents (Spark plan).
 */
export async function readAndOptimizeImageFile(file: File): Promise<string> {
  const looksLikeImage =
    file.type.startsWith('image/') ||
    /\.(png|jpe?g|webp|gif|svg)$/i.test(file.name);

  if (!looksLikeImage) {
    throw new Error('Selecciona un archivo de imagen válido (PNG, JPG, WebP o SVG).');
  }

  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('La imagen supera el límite de 10 MB.');
  }

  const rawDataUrl = await readFileAsDataUrl(file);

  if (file.type === 'image/svg+xml') {
    if (rawDataUrl.length > MAX_IMAGE_DATA_URL_LENGTH) {
      throw new Error('El archivo SVG es demasiado grande para guardarlo.');
    }
    return rawDataUrl;
  }

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    // Non-browser test environments (e.g. jsdom) lack 2D canvas decoding.
    if (rawDataUrl.length > MAX_IMAGE_DATA_URL_LENGTH) {
      throw new Error('La imagen es demasiado pesada para guardarla.');
    }
    return rawDataUrl;
  }

  const img = await loadImageElement(rawDataUrl);
  const scale = Math.min(1, MAX_DIMENSION_PX / Math.max(img.width || 1, img.height || 1));
  const targetWidth = Math.max(1, Math.round(img.width * scale));
  const targetHeight = Math.max(1, Math.round(img.height * scale));

  canvas.width = targetWidth;
  canvas.height = targetHeight;
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  let optimized = encodeCanvas(canvas, 0.8);
  if (optimized.length > MAX_IMAGE_DATA_URL_LENGTH) {
    optimized = encodeCanvas(canvas, 0.6);
  }
  if (optimized.length > MAX_IMAGE_DATA_URL_LENGTH) {
    throw new Error('La imagen sigue siendo demasiado pesada tras optimizarse. Elige otra más ligera.');
  }

  return optimized;
}
