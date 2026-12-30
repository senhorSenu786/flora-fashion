import sharp from 'sharp';

// Writes the full image plus a portrait thumbnail and a wide banner copy.
export async function writeVariants(input, base) {
  const image = sharp(input).rotate();
  const out = (width, height, position, suffix) => image.clone()
    .resize({ width, height, fit: 'cover', position }).webp({ quality: 80 }).toFile(`${base}${suffix}.webp`);
  await image.clone().resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 }).toFile(`${base}.webp`);
  await out(600, 800, sharp.strategy.attention, '-thumb');
  await out(1920, 960, 'top', '-banner');
}
