const MAX_SOURCE_IMAGE_SIZE = 8 * 1024 * 1024;
const MAX_IMAGE_DATA_URL_SIZE = 750_000;
const MAX_RESUME_SIZE = 900_000;

function readAsDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("read-failed"));
    reader.readAsDataURL(blob);
  });
}

export async function readProfileImage(file) {
  if (!file) return "";
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("invalid-image-type");
  if (file.size > MAX_SOURCE_IMAGE_SIZE) throw new Error("image-too-large");

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const compressed = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.82));
    if (!compressed) throw new Error("image-compression-failed");
    const dataUrl = await readAsDataUrl(compressed);
    if (dataUrl.length > MAX_IMAGE_DATA_URL_SIZE) throw new Error("image-output-too-large");
    return dataUrl;
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("image-")) throw error;
    throw new Error("invalid-image");
  } finally {
    bitmap?.close();
  }
}

export async function readResumeFile(file) {
  if (!file) return "";
  if (file.type !== "application/pdf" || !file.name.toLocaleLowerCase("en").endsWith(".pdf")) throw new Error("invalid-resume-type");
  if (file.size > MAX_RESUME_SIZE) throw new Error("resume-too-large");
  return readAsDataUrl(file);
}
