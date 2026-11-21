export type ImageAsset = {
  path: string;
  recommendedSize: {
    width: number;
    height: number;
  };
  alt: string;
  comment: string;
};

const image = (
  path: string,
  width: number,
  height: number,
  alt: string,
  comment: string,
): ImageAsset => ({
  path,
  recommendedSize: { width, height },
  alt,
  comment,
});

const logo = (path: string, name: string) =>
  image(path, 256, 256, `${name} logo`, "Square transparent logo; 256 × 256 source recommended.");

// Section backgrounds use CSS gradients rather than image files.
// CRYPTO_LOGO_PATHS_START
export const cryptoLogoPaths: Record<string, string> = {
  "1inch": "/logos/crypto/cleaned/1inch.png",
  binance: "/logos/crypto/binance.svg",
  bingx: "/logos/crypto/cleaned/bingx.png",
  bitfinex: "/logos/crypto/cleaned/bitfinex.png",
  bitget: "/logos/crypto/cleaned/bitget.png",
  bitmart: "/logos/crypto/cleaned/bitmart.png",
  bitmex: "/logos/crypto/bitmex.ico",
  bitpanda: "/logos/crypto/cleaned/bitpanda.png",
  bitstamp: "/logos/crypto/cleaned/bitstamp.png",
  bitvavo: "/logos/crypto/cleaned/bitvavo.png",
  bybit: "/logos/crypto/cleaned/bybit.png",
  coinbase: "/logos/crypto/coinbase.svg",
  "coinbase-wallet": "/logos/crypto/coinbase-wallet.png",
  coinex: "/logos/crypto/coinex.png",
  coingecko: "/logos/crypto/coingecko.ico",
  coinmarketcap: "/logos/crypto/coinmarketcap.svg",
  "crypto-com": "/logos/crypto/cleaned/crypto-com.png",
  curve: "/logos/crypto/cleaned/curve.png",
  deribit: "/logos/crypto/deribit.png",
  dexscreener: "/logos/crypto/dexscreener.ico",
  dydx: "/logos/crypto/dydx.svg",
  exodus: "/logos/crypto/exodus.ico",
  gateio: "/logos/crypto/cleaned/gateio.png",
  gemini: "/logos/crypto/gemini.png",
  glassnode: "/logos/crypto/cleaned/glassnode.png",
  gmx: "/logos/crypto/gmx.svg",
  htx: "/logos/crypto/htx.png",
  hyperliquid: "/logos/crypto/hyperliquid.png",
  jupiter: "/logos/crypto/cleaned/jupiter.png",
  kraken: "/logos/crypto/cleaned/kraken.png",
  kucoin: "/logos/crypto/kucoin.svg",
  lbank: "/logos/crypto/lbank.png",
  ledger: "/logos/crypto/ledger.png",
  metamask: "/logos/crypto/metamask.png",
  mexc: "/logos/crypto/cleaned/mexc.png",
  okx: "/logos/crypto/okx.svg",
  pancakeswap: "/logos/crypto/pancakeswap.png",
  phantom: "/logos/crypto/cleaned/phantom.png",
  phemex: "/logos/crypto/phemex.png",
  poloniex: "/logos/crypto/cleaned/poloniex.png",
  probit: "/logos/crypto/probit.ico",
  raydium: "/logos/crypto/raydium.ico",
  tradingview: "/logos/crypto/tradingview.svg",
  trezor: "/logos/crypto/trezor.svg",
  "trust-wallet": "/logos/crypto/trust-wallet.png",
  uniswap: "/logos/crypto/cleaned/uniswap.png",
  upbit: "/logos/crypto/upbit.png",
  whitebit: "/logos/crypto/cleaned/whitebit.png",
};
// CRYPTO_LOGO_PATHS_END

const cryptoLogos = Object.fromEntries(
  Object.entries(cryptoLogoPaths).map(([slug, path]) => [
    slug,
    logo(path, slug.replace(/-/g, " ")),
  ]),
) as Record<string, ImageAsset>;

export const images = {
  hero: {
    portrait: image(
      "/hero-portrait.png",
      1215,
      768,
      "Md Monir Hosen speaking in a green shirt",
      "Transparent cutout made from the supplied photo; preserve its proportions.",
    ),
    hands: {
      left: image(
        "/monir-hand-left.png",
        444,
        250,
        "Left hand detail of Md Monir Hosen",
        "Optional transparent left-hand layer aligned to the Hero portrait canvas.",
      ),
      right: image(
        "/monir-hand-right.png",
        444,
        250,
        "Right hand detail of Md Monir Hosen",
        "Optional transparent right-hand layer aligned to the Hero portrait canvas.",
      ),
    },
  },
  about: {
    portrait: image(
      "/hero-portrait.png",
      1215,
      768,
      "Md Monir Hosen",
      "Transparent portrait shared with the Hero; preserve its proportions.",
    ),
  },
  websites: {
    shoplex: image(
      "/sites/shoplex-preview.svg",
      1400,
      2100,
      "Shoplex website screenshot",
      "Full-page storefront preview; keep the tall 2:3 aspect ratio.",
    ),
    mahfilMap: image(
      "/sites/mahfilmap-preview.svg",
      1400,
      2100,
      "Mahfil Map website screenshot",
      "Full-page website preview; keep the tall 2:3 aspect ratio.",
    ),
  },
  projects: {
    contentSystem: image(
      "/projects/project-01.svg",
      1200,
      800,
      "Digital content system project preview",
      "Landscape project preview; replace with a 3:2 screenshot.",
    ),
    commerceKit: image(
      "/projects/project-02.svg",
      1200,
      800,
      "Commerce growth project preview",
      "Landscape project preview; replace with a 3:2 screenshot.",
    ),
    tradingDesk: image(
      "/projects/project-03.svg",
      1200,
      800,
      "Trading research desk project preview",
      "Landscape project preview; replace with a 3:2 screenshot.",
    ),
  },
  cryptoLogos,
  brand: {
    openGraph: image(
      "/og-image.png",
      1200,
      630,
      "Md Monir Hosen — Creator, Editor & Digital Professional",
      "Open Graph preview; use a 1200 × 630 image.",
    ),
    favicon: image(
      "/favicon.svg",
      64,
      64,
      "Md Monir Hosen site icon",
      "Square browser icon; 64 × 64 source recommended.",
    ),
  },
} as const;
