import { images } from "@/data/images";

/**
 * Edit the crypto platform library here.
 * Run `npm run fetch-logos` to download logos into public/logos/crypto and update
 * cryptoLogoPaths. For manual assets, add a slug-to-path entry there. Cards show
 * the full platform name if a configured file is missing.
 */
export type CryptoCategory = "Exchanges" | "DEX" | "Wallets" | "Tools";

export type CryptoPlatform = {
  name: string;
  slug: string;
  category: CryptoCategory;
  logo: (typeof images.cryptoLogos)[string];
  link: string;
};

export const cryptoPlatformLinks: Record<string, string> = {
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

export const cryptoData = {
  id: "crypto-expert",
  headline: "What most people don't know — I'm an expert here.",
  intro: "Hands-on experience with exchanges, wallets and market tools.",
  ctaReplay: "Replay",
  filterLabel: "Crypto platform categories",
  filters: ["All", "Exchanges", "DEX", "Wallets", "Tools"] as const,
  risk: "This is a showcase of experience, not investment advice.",
  tickerFallback: [
    { id: "btc", symbol: "BTC", name: "Bitcoin", price: 104820.16, change: 1.82 },
    { id: "eth", symbol: "ETH", name: "Ethereum", price: 3524.48, change: -0.34 },
    { id: "sol", symbol: "SOL", name: "Solana", price: 238.72, change: 2.16 },
    { id: "bnb", symbol: "BNB", name: "BNB", price: 711.36, change: 0.58 },
  ],
};

const cex = [
  ["Binance", "binance"], ["Bitget", "bitget"], ["Bybit", "bybit"],
  ["OKX", "okx"], ["KuCoin", "kucoin"], ["MEXC", "mexc"],
  ["Gate.io", "gateio"], ["Coinbase", "coinbase"], ["Kraken", "kraken"],
  ["HTX", "htx"], ["BingX", "bingx"], ["Bitfinex", "bitfinex"],
  ["Crypto.com", "crypto-com"], ["Bitstamp", "bitstamp"], ["Gemini", "gemini"],
  ["Upbit", "upbit"], ["Phemex", "phemex"], ["CoinEx", "coinex"],
  ["LBank", "lbank"], ["BitMart", "bitmart"], ["WhiteBIT", "whitebit"],
  ["Bitvavo", "bitvavo"], ["Bitpanda", "bitpanda"], ["Deribit", "deribit"],
  ["BitMEX", "bitmex"], ["Poloniex", "poloniex"], ["ProBit", "probit"],
] as const;

const dex = [
  ["Uniswap", "uniswap"], ["PancakeSwap", "pancakeswap"], ["dYdX", "dydx"],
  ["Hyperliquid", "hyperliquid"], ["Jupiter", "jupiter"], ["Raydium", "raydium"],
  ["Curve", "curve"], ["1inch", "1inch"], ["GMX", "gmx"],
] as const;

const wallets = [
  ["MetaMask", "metamask"], ["Trust Wallet", "trust-wallet"], ["Phantom", "phantom"],
  ["Ledger", "ledger"], ["Trezor", "trezor"], ["Exodus", "exodus"],
  ["Coinbase Wallet", "coinbase-wallet"],
] as const;

const tools = [
  ["TradingView", "tradingview"], ["CoinMarketCap", "coinmarketcap"],
  ["CoinGecko", "coingecko"], ["DexScreener", "dexscreener"], ["Glassnode", "glassnode"],
] as const;

export const cryptoPlatforms: CryptoPlatform[] = [
  ...cex.map(([name, slug]) => ({
    name, slug, category: "Exchanges" as const,
    logo: images.cryptoLogos[slug],
    link: cryptoPlatformLinks[slug],
  })),
  ...dex.map(([name, slug]) => ({
    name, slug, category: "DEX" as const,
    logo: images.cryptoLogos[slug],
    link: cryptoPlatformLinks[slug],
  })),
  ...wallets.map(([name, slug]) => ({
    name, slug, category: "Wallets" as const,
    logo: images.cryptoLogos[slug],
    link: cryptoPlatformLinks[slug],
  })),
  ...tools.map(([name, slug]) => ({
    name, slug, category: "Tools" as const,
    logo: images.cryptoLogos[slug],
    link: cryptoPlatformLinks[slug],
  })),
];
