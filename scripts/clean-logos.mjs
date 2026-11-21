import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceFile = path.join(root, "data", "images.ts");
const logoDirectory = path.join(root, "public", "logos", "crypto");
const outputDirectory = path.join(logoDirectory, "cleaned");
const dryRun = process.argv.includes("--dry-run");
const backgroundThreshold = 72;
const minimumBorderCoverage = 0.7;

function colorDistance(data, pixelIndex, color) {
  const offset = pixelIndex * 4;
  const red = data[offset] - color[0];
  const green = data[offset + 1] - color[1];
  const blue = data[offset + 2] - color[2];
  return Math.sqrt(red * red + green * green + blue * blue);
}

function sampleCorner(data, width, height, left, top) {
  const size = Math.max(1, Math.min(8, Math.floor(Math.min(width, height) * 0.025)));
  const red = [];
  const green = [];
  const blue = [];
  let alpha = 0;

  for (let y = top ? height - size : 0; y < (top ? height : size); y += 1) {
    for (let x = left ? width - size : 0; x < (left ? width : size); x += 1) {
      const offset = (y * width + x) * 4;
      red.push(data[offset]);
      green.push(data[offset + 1]);
      blue.push(data[offset + 2]);
      alpha += data[offset + 3];
    }
  }

  const count = red.length;
  const mean = (channel) => Math.round(channel.reduce((sum, value) => sum + value, 0) / count);
  return [mean(red), mean(green), mean(blue), Math.round(alpha / count)];
}

function interpolateColor(corners, x, y, width, height) {
  const horizontal = width > 1 ? x / (width - 1) : 0;
  const vertical = height > 1 ? y / (height - 1) : 0;
  return [0, 1, 2].map((channel) => {
    const top = corners[0][channel] * (1 - horizontal) + corners[1][channel] * horizontal;
    const bottom = corners[2][channel] * (1 - horizontal) + corners[3][channel] * horizontal;
    return top * (1 - vertical) + bottom * vertical;
  });
}

function isBackgroundPixel(data, pixelIndex, x, y, width, height, corners, removeNearWhite) {
  const offset = pixelIndex * 4;
  const red = data[offset];
  const green = data[offset + 1];
  const blue = data[offset + 2];
  const nearWhite =
    removeNearWhite &&
    Math.min(red, green, blue) >= 218 &&
    Math.max(red, green, blue) - Math.min(red, green, blue) <= 56;
  return (
    data[offset + 3] > 8 &&
    (nearWhite ||
      colorDistance(data, pixelIndex, interpolateColor(corners, x, y, width, height)) <=
        backgroundThreshold)
  );
}

function removeEdgeBackground(data, width, height) {
  const corners = [
    sampleCorner(data, width, height, false, false),
    sampleCorner(data, width, height, true, false),
    sampleCorner(data, width, height, false, true),
    sampleCorner(data, width, height, true, true),
  ];
  if (corners.filter((corner) => corner[3] >= 235).length < 2) return 0;
  const removeNearWhite = corners.filter(
    (corner) => Math.min(corner[0], corner[1], corner[2]) >= 200,
  ).length >= 2;

  let matchingBorderPixels = 0;
  let borderPixels = 0;
  for (let x = 0; x < width; x += 1) {
    for (const y of [0, height - 1]) {
      borderPixels += 1;
      if (isBackgroundPixel(data, y * width + x, x, y, width, height, corners, removeNearWhite)) {
        matchingBorderPixels += 1;
      }
    }
  }
  for (let y = 1; y < height - 1; y += 1) {
    for (const x of [0, width - 1]) {
      borderPixels += 1;
      if (isBackgroundPixel(data, y * width + x, x, y, width, height, corners, removeNearWhite)) {
        matchingBorderPixels += 1;
      }
    }
  }
  if (matchingBorderPixels / borderPixels < minimumBorderCoverage) return 0;

  const visited = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;
  const addIfBackground = (x, y) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const pixelIndex = y * width + x;
    if (
      visited[pixelIndex] ||
      !isBackgroundPixel(data, pixelIndex, x, y, width, height, corners, removeNearWhite)
    ) {
      return;
    }
    visited[pixelIndex] = 1;
    queue[tail] = pixelIndex;
    tail += 1;
  };

  for (let x = 0; x < width; x += 1) {
    addIfBackground(x, 0);
    addIfBackground(x, height - 1);
  }
  for (let y = 1; y < height - 1; y += 1) {
    addIfBackground(0, y);
    addIfBackground(width - 1, y);
  }

  while (head < tail) {
    const pixelIndex = queue[head];
    head += 1;
    const x = pixelIndex % width;
    const y = Math.floor(pixelIndex / width);
    addIfBackground(x - 1, y);
    addIfBackground(x + 1, y);
    addIfBackground(x, y - 1);
    addIfBackground(x, y + 1);
  }

  if (tail < width * height * 0.02 || tail > width * height * 0.99) return 0;
  for (let pixelIndex = 0; pixelIndex < visited.length; pixelIndex += 1) {
    if (visited[pixelIndex]) data[pixelIndex * 4 + 3] = 0;
  }
  return tail;
}

function readIconFrame(buffer) {
  const count = buffer.readUInt16LE(4);
  const entries = Array.from({ length: count }, (_, index) => {
    const offset = 6 + index * 16;
    const width = buffer[offset] || 256;
    const height = buffer[offset + 1] || 256;
    return {
      width,
      height,
      bitDepth: buffer.readUInt16LE(offset + 6),
      size: buffer.readUInt32LE(offset + 8),
      offset: buffer.readUInt32LE(offset + 12),
    };
  }).sort((a, b) => b.width * b.height - a.width * a.height || b.bitDepth - a.bitDepth);

  const frame = entries[0];
  const image = buffer.subarray(frame.offset, frame.offset + frame.size);
  if (image.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return image;
  }

  const headerSize = image.readUInt32LE(0);
  const width = image.readInt32LE(4);
  const height = Math.floor(Math.abs(image.readInt32LE(8)) / 2);
  const bitDepth = image.readUInt16LE(14);
  const compression = image.readUInt32LE(16);
  if (compression !== 0 || ![8, 24, 32].includes(bitDepth)) {
    throw new Error("Unsupported ICO bitmap encoding");
  }

  const paletteCount = bitDepth === 8 ? image.readUInt32LE(32) || 256 : 0;
  const paletteOffset = headerSize;
  const colorDataOffset = paletteOffset + paletteCount * 4;
  const xorRowSize = Math.ceil((width * bitDepth) / 32) * 4;
  const maskRowSize = Math.ceil(width / 32) * 4;
  const maskOffset = colorDataOffset + xorRowSize * height;
  const rgba = Buffer.alloc(width * height * 4);
  let hasAlpha = false;

  for (let y = 0; y < height; y += 1) {
    const sourceY = height - 1 - y;
    for (let x = 0; x < width; x += 1) {
      const pixelOffset = sourceY * xorRowSize + colorDataOffset;
      const outputOffset = (y * width + x) * 4;
      if (bitDepth === 32) {
        const offset = pixelOffset + x * 4;
        rgba[outputOffset] = image[offset + 2];
        rgba[outputOffset + 1] = image[offset + 1];
        rgba[outputOffset + 2] = image[offset];
        rgba[outputOffset + 3] = image[offset + 3];
        if (image[offset + 3] > 0) hasAlpha = true;
      } else if (bitDepth === 24) {
        const offset = pixelOffset + x * 3;
        rgba[outputOffset] = image[offset + 2];
        rgba[outputOffset + 1] = image[offset + 1];
        rgba[outputOffset + 2] = image[offset];
        rgba[outputOffset + 3] = 255;
      } else {
        const paletteIndex = image[pixelOffset + x];
        const offset = paletteOffset + paletteIndex * 4;
        rgba[outputOffset] = image[offset + 2];
        rgba[outputOffset + 1] = image[offset + 1];
        rgba[outputOffset + 2] = image[offset];
        rgba[outputOffset + 3] = 255;
      }
    }
  }

  if (!hasAlpha) {
    for (let y = 0; y < height; y += 1) {
      const maskY = height - 1 - y;
      for (let x = 0; x < width; x += 1) {
        const maskByte = image[maskOffset + maskY * maskRowSize + Math.floor(x / 8)];
        const transparent = (maskByte & (1 << (7 - (x % 8)))) !== 0;
        if (transparent) rgba[(y * width + x) * 4 + 3] = 0;
      }
    }
  }

  return sharp(rgba, { raw: { width, height, channels: 4 } }).png().toBuffer();
}

async function loadImage(sourcePath) {
  const extension = path.extname(sourcePath).toLowerCase();
  const buffer = await readFile(sourcePath);
  return extension === ".ico" ? readIconFrame(buffer) : buffer;
}

async function main() {
  const source = await readFile(sourceFile, "utf8");
  const mappings = Array.from(
    source.matchAll(/(?:"([^"]+)"|([a-zA-Z0-9-]+)):\s*"\/logos\/crypto\/([^"]+)"/g),
    (match) => ({ slug: match[1] ?? match[2], filename: match[3] }),
  );
  const cleanedLogos = new Set();
  let skipped = 0;

  for (const { slug, filename } of mappings) {
    if (!/\.(png|jpe?g|webp|ico)$/i.test(filename)) continue;
    const sourcePath = path.join(logoDirectory, filename);
    const input = await loadImage(sourcePath);
    const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({
      resolveWithObject: true,
    });
    const removed = removeEdgeBackground(data, info.width, info.height);
    if (!removed) {
      skipped += 1;
      console.log(`Skipped ${filename}: no uniform edge background detected`);
      continue;
    }

    const outputPath = path.join(outputDirectory, `${slug}.png`);
    if (!dryRun) {
      await mkdir(outputDirectory, { recursive: true });
      await sharp(data, {
        raw: { width: info.width, height: info.height, channels: 4 },
      }).png().toFile(outputPath);
    }
    cleanedLogos.add(slug);
    console.log(
      `${dryRun ? "Would clean" : "Cleaned"} ${filename}: ${Math.round(
        (removed / (info.width * info.height)) * 100,
      )}% background removed`,
    );
  }

  if (!dryRun && cleanedLogos.size > 0) {
    const updatedSource = source.replace(
      /(?:"([^"]+)"|([a-zA-Z0-9-]+)):\s*"\/logos\/crypto\/([^"]+)"/g,
      (entry, quotedSlug, bareSlug) => {
        const slug = quotedSlug ?? bareSlug;
        const key = quotedSlug ? `"${slug}"` : slug;
        return cleanedLogos.has(slug)
          ? `${key}: "/logos/crypto/cleaned/${slug}.png"`
          : entry;
      },
    );
    await writeFile(sourceFile, updatedSource);
  }

  console.log(
    `Logo cleanup ${dryRun ? "preview" : "complete"}: ${cleanedLogos.size} cleaned, ${skipped} unchanged.`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
