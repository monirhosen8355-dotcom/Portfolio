import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceFile = path.join(root, "data", "crypto.ts");
const imageFile = path.join(root, "data", "images.ts");
const outputDirectory = path.join(root, "public", "logos", "crypto");
const extensions = new Set(["svg", "png", "webp", "jpg", "jpeg", "ico"]);
const iconAliases = {
  "crypto-com": "crypto-dot-com",
  "trust-wallet": "trustwallet",
  "coinbase-wallet": "coinbasewallet",
  "coinmarketcap": "coinmarketcap",
  "gateio": "gate",
  "whitebit": "whitebit",
  "1inch": "1inch",
};
const officialSites = {
  binance: "https://www.binance.com/",
  bitget: "https://www.bitget.com/",
  bybit: "https://www.bybit.com/",
  okx: "https://www.okx.com/",
  kucoin: "https://www.kucoin.com/",
  mexc: "https://www.mexc.com/",
  gateio: "https://www.gate.io/",
  coinbase: "https://www.coinbase.com/",
  kraken: "https://www.kraken.com/",
  htx: "https://www.htx.com/",
  bingx: "https://bingx.com/",
  bitfinex: "https://www.bitfinex.com/",
  "crypto-com": "https://crypto.com/",
  bitstamp: "https://www.bitstamp.net/",
  gemini: "https://www.gemini.com/",
  upbit: "https://upbit.com/",
  phemex: "https://phemex.com/",
  coinex: "https://www.coinex.com/",
  lbank: "https://www.lbank.com/",
  bitmart: "https://www.bitmart.com/",
  whitebit: "https://whitebit.com/",
  bitvavo: "https://bitvavo.com/",
  bitpanda: "https://www.bitpanda.com/",
  deribit: "https://www.deribit.com/",
  bitmex: "https://www.bitmex.com/",
  poloniex: "https://poloniex.com/",
  probit: "https://www.probit.com/",
  uniswap: "https://app.uniswap.org/",
  pancakeswap: "https://pancakeswap.finance/",
  dydx: "https://dydx.trade/",
  hyperliquid: "https://hyperliquid.xyz/",
  jupiter: "https://jup.ag/",
  raydium: "https://raydium.io/",
  curve: "https://curve.fi/",
  "1inch": "https://1inch.io/",
  gmx: "https://gmx.io/",
  metamask: "https://metamask.io/",
  "trust-wallet": "https://trustwallet.com/",
  phantom: "https://phantom.app/",
  ledger: "https://www.ledger.com/",
  trezor: "https://trezor.io/",
  exodus: "https://www.exodus.com/",
  "coinbase-wallet": "https://www.coinbase.com/wallet",
  tradingview: "https://www.tradingview.com/",
  coinmarketcap: "https://coinmarketcap.com/",
  coingecko: "https://www.coingecko.com/",
  dexscreener: "https://dexscreener.com/",
  glassnode: "https://glassnode.com/",
};
const exchangeAliases = {
  okx: ["okex"],
  gateio: ["gate", "gate.io"],
  htx: ["huobi", "huobi global"],
  "crypto-com": ["crypto.com", "crypto.com exchange"],
  probit: ["probit global"],
};

function normalize(value) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function parsePlatforms(source) {
  const platforms = [];
  for (const match of source.matchAll(/const (cex|dex|wallets|tools) = \[([\s\S]*?)\] as const;/g)) {
    const category = match[1];
    for (const entry of match[2].matchAll(/\[\s*"([^"]+)"\s*,\s*"([^"]+)"\s*\]/g)) {
      platforms.push({ name: entry[1], slug: entry[2], category });
    }
  }
  if (platforms.length === 0) throw new Error("No crypto platforms found in data/crypto.ts");
  const unique = new Map(platforms.map((platform) => [platform.slug, platform]));
  if (unique.size !== platforms.length) {
    throw new Error("Duplicate crypto platform slugs found in data/crypto.ts");
  }
  return platforms;
}

function updateLogoPaths(source, logoPaths) {
  const start = "// CRYPTO_LOGO_PATHS_START";
  const end = "// CRYPTO_LOGO_PATHS_END";
  const startIndex = source.indexOf(start);
  const endIndex = source.indexOf(end);
  if (startIndex < 0 || endIndex < startIndex) {
    throw new Error("Missing generated logo-path markers in data/images.ts");
  }

  const preservedPaths = Object.fromEntries(
    Array.from(
      source.slice(startIndex + start.length, endIndex).matchAll(
        /(?:"([^"]+)"|([a-zA-Z0-9-]+)):\s*"([^"]+)"/g,
      ),
      (match) => [match[1] ?? match[2], match[3]],
    ),
  );
  const entries = Object.entries({ ...preservedPaths, ...logoPaths })
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([slug, logo]) => `  ${JSON.stringify(slug)}: ${JSON.stringify(logo)},`)
    .join("\n");
  const replacement = `${start}\nexport const cryptoLogoPaths: Record<string, string> = {\n${entries}\n};\n${end}`;
  return `${source.slice(0, startIndex)}${replacement}${source.slice(endIndex + end.length)}`;
}

async function fetchResponse(url) {
  const response = await fetch(url, {
    headers: { "user-agent": "MdMonirHosenPortfolioLogoFetcher/1.0" },
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response;
}

function getExtension(response, url, body) {
  const contentType = response.headers.get("content-type")?.split(";")[0].trim();
  const mimeExtensions = {
    "image/svg+xml": "svg",
    "image/png": "png",
    "image/webp": "webp",
    "image/jpeg": "jpg",
    "image/x-icon": "ico",
    "image/vnd.microsoft.icon": "ico",
  };
  if (mimeExtensions[contentType]) return mimeExtensions[contentType];
  if (contentType === "text/html") throw new Error("Source returned HTML instead of a logo");

  const fromUrl = path.extname(new URL(url).pathname).slice(1).toLowerCase();
  if (extensions.has(fromUrl)) return fromUrl;
  if (body.subarray(0, 256).toString("utf8").includes("<svg")) return "svg";
  throw new Error(`Unsupported image type: ${contentType ?? "unknown"}`);
}

function normalizeSvg(body) {
  const svg = body.toString("utf8");
  if (!svg.includes("<svg")) throw new Error("Invalid SVG response");
  return Buffer.from(
    svg
      .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "")
      .replace(/<foreignObject\b[^>]*>[\s\S]*?<\/foreignObject\s*>/gi, "")
      .replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi, ""),
  );
}

function imageDimensions(extension, body) {
  if (extension === "png" && body.length >= 24) {
    return { width: body.readUInt32BE(16), height: body.readUInt32BE(20) };
  }
  if (extension === "ico" && body.length >= 22) {
    return { width: body[6] || 256, height: body[7] || 256 };
  }
  if (extension !== "jpg" && extension !== "jpeg") return null;

  const frameMarkers = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);
  let offset = 2;
  while (offset + 9 < body.length) {
    if (body[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = body[offset + 1];
    offset += 2;
    if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    const segmentLength = body.readUInt16BE(offset);
    if (frameMarkers.has(marker)) {
      return {
        height: body.readUInt16BE(offset + 3),
        width: body.readUInt16BE(offset + 5),
      };
    }
    offset += segmentLength;
  }
  return null;
}

function isLowResolution(filename, body) {
  const extension = path.extname(filename).slice(1).toLowerCase();
  if (extension === "svg") return false;
  const dimensions = imageDimensions(extension, body);
  return !dimensions || Math.min(dimensions.width, dimensions.height) < 96;
}

async function fetchLogo(url) {
  const response = await fetchResponse(url);
  let body = Buffer.from(await response.arrayBuffer());
  const extension = getExtension(response, url, body);
  if (extension === "svg") body = normalizeSvg(body);
  return { body, extension, url };
}

function exchangeImage(platform, exchanges) {
  const candidates = [
    platform.slug,
    platform.name,
    ...(exchangeAliases[platform.slug] ?? []),
  ].map(normalize);
  return exchanges.find((exchange) =>
    candidates.includes(normalize(exchange.id)) ||
    candidates.includes(normalize(exchange.name)),
  )?.image;
}

function exchangeImageCandidates(image) {
  if (!image) return [];
  const large = image.replace(/\/small\//, "/large/");
  return large === image ? [image] : [large, image];
}

function parseIconLinks(html, pageUrl) {
  const links = Array.from(html.matchAll(/<link\b[^>]*>/gi), ([tag]) => {
    const rel = tag.match(/\brel=["']([^"']+)["']/i)?.[1]?.toLowerCase() ?? "";
    const href = tag.match(/\bhref=["']([^"']+)["']/i)?.[1];
    const sizes = tag.match(/\bsizes=["']([^"']+)["']/i)?.[1] ?? "";
    const size = Math.max(
      0,
      ...Array.from(sizes.matchAll(/(\d+)x(\d+)/gi), (match) => Number(match[1])),
    );
    if (!href || !/(^|\s)(icon|apple-touch-icon)(\s|$)/i.test(rel)) return null;
    try {
      return {
        url: new URL(href.replace(/&amp;/g, "&"), pageUrl).href,
        priority: /apple-touch-icon/i.test(rel) ? 2 : 1,
        size,
      };
    } catch {
      return null;
    }
  }).filter(Boolean);

  return links.sort((a, b) => b.priority - a.priority || b.size - a.size);
}

async function officialLogoCandidates(platform) {
  const homepage = officialSites[platform.slug];
  if (!homepage) return [];

  const candidates = [];
  try {
    const response = await fetchResponse(homepage);
    const html = await response.text();
    candidates.push(...parseIconLinks(html, response.url));
  } catch (error) {
    console.warn(`  Official site unavailable for ${platform.name}: ${error.message}`);
  }

  const origin = new URL(homepage).origin;
  candidates.push(
    { url: new URL("/apple-touch-icon.png", origin).href, priority: 0, size: 0 },
    { url: new URL("/favicon.ico", origin).href, priority: 0, size: 0 },
  );
  return [...new Map(candidates.map((candidate) => [candidate.url, candidate])).values()];
}

async function main() {
  const source = await readFile(sourceFile, "utf8");
  const imageSource = await readFile(imageFile, "utf8");
  const platforms = parsePlatforms(source);
  await mkdir(outputDirectory, { recursive: true });

  const existingFiles = new Set(await readdir(outputDirectory));
  const seenHashes = new Set();
  const logoPaths = {};
  const exchanges = await (async () => {
    try {
      const response = await fetchResponse(
        "https://api.coingecko.com/api/v3/exchanges?per_page=250",
      );
      return await response.json();
    } catch (error) {
      console.warn(`CoinGecko exchange list unavailable: ${error.message}`);
      return [];
    }
  })();
  const failures = [];
  let downloaded = 0;
  let preserved = 0;
  let refreshed = 0;
  const refreshLowResolution = process.argv.includes("--refresh-low-resolution");

  for (const platform of platforms) {
    const existing = Array.from(existingFiles).find((file) =>
      new RegExp(`^${platform.slug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\.(svg|png|webp|jpg|jpeg|ico)$`, "i").test(file),
    );
    let existingHash = null;
    if (existing) {
      const body = await readFile(path.join(outputDirectory, existing));
      existingHash = createHash("sha256").update(body).digest("hex");
      if (!refreshLowResolution || !isLowResolution(existing, body)) {
        seenHashes.add(existingHash);
        logoPaths[platform.slug] = `/logos/crypto/${existing}`;
        preserved += 1;
        console.log(`Kept ${platform.name}: ${existing}`);
        continue;
      }
      console.log(`Refreshing low-resolution logo for ${platform.name}: ${existing}`);
    }

    const iconSlug = iconAliases[platform.slug] ?? platform.slug;
    const candidates = [
      `https://cdn.simpleicons.org/${encodeURIComponent(iconSlug)}`,
      `https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/${encodeURIComponent(iconSlug)}.svg`,
    ];
    if (platform.category === "cex") {
      candidates.push(...exchangeImageCandidates(exchangeImage(platform, exchanges)));
    }

    let saved = false;
    const attempt = async (url) => {
      try {
        const asset = await fetchLogo(url);
        const hash = createHash("sha256").update(asset.body).digest("hex");
        if (seenHashes.has(hash) && hash !== existingHash) {
          console.warn(`  Skipped duplicate logo for ${platform.name}: ${url}`);
          return false;
        }
        const filename = `${platform.slug}.${asset.extension}`;
        await writeFile(path.join(outputDirectory, filename), asset.body, {
          flag: existing ? "w" : "wx",
        });
        existingFiles.add(filename);
        if (existingHash) seenHashes.delete(existingHash);
        seenHashes.add(hash);
        if (existing) refreshed += 1;
        else downloaded += 1;
        console.log(`Saved ${platform.name}: ${filename} (${new URL(url).hostname})`);
        return filename;
      } catch {
        return null;
      }
    };

    for (const url of candidates) {
      const filename = await attempt(url);
      if (filename) {
        logoPaths[platform.slug] = `/logos/crypto/${filename}`;
        saved = true;
        break;
      }
    }
    if (!saved) {
      const siteIcons = await officialLogoCandidates(platform);
      for (const candidate of siteIcons) {
        const filename = await attempt(candidate.url);
        if (filename) {
          logoPaths[platform.slug] = `/logos/crypto/${filename}`;
          saved = true;
          break;
        }
      }
    }

    if (!saved) failures.push(`${platform.name} (${platform.slug})`);
  }

  const updatedImageSource = updateLogoPaths(imageSource, logoPaths);
  if (updatedImageSource !== imageSource) await writeFile(imageFile, updatedImageSource);

  console.log(`\nLogo fetch complete: ${downloaded} downloaded, ${refreshed} refreshed, ${preserved} preserved, ${failures.length} missing.`);
  if (failures.length) {
    console.warn(`Add these manually to public/logos/crypto/:\n${failures.join("\n")}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
