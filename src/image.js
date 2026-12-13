export async function compress(file) {
  const img = await createImageBitmap(file),
    c = document.createElement("canvas"),
    r = Math.min(1, 1200 / Math.max(img.width, img.height));
  c.width = img.width * r;
  c.height = img.height * r;
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  const result = c.toDataURL("image/webp", 0.8);
  img.close();
  return result;
}
