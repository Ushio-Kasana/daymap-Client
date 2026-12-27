import { t } from "./i18n";

const MAX_BYTES = 8 * 1024 * 1024;
const MAX_BACKGROUND_BYTES = 16 * 1024 * 1024;
const SIZE = 256;

/// Reads a picture chosen from this device and returns a small square data URL
/// for the local profile. It is cropped to a circle by the avatar styles and
/// never uploaded; keeping it at 256px stops localStorage filling up.
export async function readProfilePhoto(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error(t("Choose an image file."));
  }
  if (file.size > MAX_BYTES) {
    throw new Error(t("That picture is larger than 8 MB."));
  }
  const url = URL.createObjectURL(file);
  try {
    const image = await loadImage(url);
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    const context = canvas.getContext("2d");
    if (!context) throw new Error(t("That picture couldn't be prepared."));
    const scale = Math.max(SIZE / image.width, SIZE / image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    context.drawImage(
      image,
      (SIZE - width) / 2,
      (SIZE - height) / 2,
      width,
      height,
    );
    return canvas.toDataURL("image/webp", 0.86);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/// Reads a wallpaper from this device and returns a wide, compressed data URL.
/// It is stored locally with the profile and never uploaded.
export async function readBackgroundImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error(t("Choose an image file."));
  }
  if (file.size > MAX_BACKGROUND_BYTES) {
    throw new Error(t("That picture is larger than 16 MB."));
  }
  const url = URL.createObjectURL(file);
  try {
    const image = await loadImage(url);
    const max = 1600;
    const scale = Math.min(1, max / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error(t("That picture couldn't be prepared."));
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.8);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(t("That picture couldn't be read.")));
    image.src = url;
  });
}
