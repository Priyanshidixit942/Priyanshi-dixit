const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_ORIGINAL_BYTES = 10 * 1024 * 1024; // 10 MB input limit
const MAX_DIMENSION_PX = 900;
const JPEG_QUALITY = 0.72;

export interface ProcessedImageResult {
  ok: boolean;
  dataUrl?: string;
  error?: string;
  originalSizeKB?: number;
  compressedSizeKB?: number;
}

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  const lowerName = file.name.toLowerCase();
  const hasAllowedExt =
    lowerName.endsWith('.jpg') ||
    lowerName.endsWith('.jpeg') ||
    lowerName.endsWith('.png') ||
    lowerName.endsWith('.webp');

  if (!ALLOWED_MIME_TYPES.includes(file.type) && !hasAllowedExt) {
    return {
      valid: false,
      error: 'Unsupported file format. Please upload a JPG, JPEG, PNG, or WEBP image.',
    };
  }

  if (file.size > MAX_ORIGINAL_BYTES) {
    return {
      valid: false,
      error: 'Image file is too large (max 10 MB). Please choose a smaller photograph.',
    };
  }

  return { valid: true };
}

/**
 * Resizes and compresses an uploaded image to a lightweight Base64 JPEG data URL
 * so localStorage capacity is preserved cleanly.
 */
export function compressImageToDataUrl(file: File): Promise<ProcessedImageResult> {
  const validation = validateImageFile(file);
  if (!validation.valid) {
    return Promise.resolve({ ok: false, error: validation.error });
  }

  return new Promise((resolve) => {
    const reader = new FileReader();

    reader.onerror = () => {
      resolve({
        ok: false,
        error: 'Could not read the selected image file. Please try another file.',
      });
    };

    reader.onload = () => {
      const rawDataUrl = reader.result as string;
      const img = new Image();

      img.onerror = () => {
        resolve({
          ok: false,
          error: 'The selected file does not appear to be a valid image.',
        });
      };

      img.onload = () => {
        try {
          let { width, height } = img;

          if (width > MAX_DIMENSION_PX || height > MAX_DIMENSION_PX) {
            if (width >= height) {
              height = Math.round((height * MAX_DIMENSION_PX) / width);
              width = MAX_DIMENSION_PX;
            } else {
              width = Math.round((width * MAX_DIMENSION_PX) / height);
              height = MAX_DIMENSION_PX;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve({
              ok: true,
              dataUrl: rawDataUrl,
              originalSizeKB: Math.round(file.size / 1024),
              compressedSizeKB: Math.round((rawDataUrl.length * 0.75) / 1024),
            });
            return;
          }

          // Fill white background before drawing so transparent PNGs convert cleanly to JPEG
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          const compressedDataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
          resolve({
            ok: true,
            dataUrl: compressedDataUrl,
            originalSizeKB: Math.round(file.size / 1024),
            compressedSizeKB: Math.round((compressedDataUrl.length * 0.75) / 1024),
          });
        } catch {
          resolve({
            ok: false,
            error: 'Failed to process the image. Please try another photo.',
          });
        }
      };

      img.src = rawDataUrl;
    };

    reader.readAsDataURL(file);
  });
}
