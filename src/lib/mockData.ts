import { TokenPair, TokenBadge, TokenStatus } from '@/types';

// Token price history for realistic updates
const tokenPriceHistory = new Map<string, { price: number; change: number; timestamp: number }>();

const TOKEN_NAMES = [
  { symbol: 'CAT', name: 'cat', image: 'https://picsum.photos/seed/cat/100/100' },
  { symbol: 'PIPI', name: 'PI', image: 'https://picsum.photos/seed/pi/100/100' },
  { symbol: 'UP', name: 'Uptick Network', image: 'https://picsum.photos/seed/uptick/100/100' },
  { symbol: 'Wizard', name: 'zigfriedwizard', image: 'https://picsum.photos/seed/wizard/100/100' },
  { symbol: 'W', name: 'W Coin', image: 'https://picsum.photos/seed/wcoin/100/100' },
  { symbol: 'YUMMM', name: 'is not wrong', image: 'https://picsum.photos/seed/yummm/100/100' },
  { symbol: 'CATUTU', name: 'CATUTU', image: 'https://picsum.photos/seed/catutu/100/100' },
];

const randomInRange = (min: number, max: number): number => {
  return Math.random() * (max - min) + min;
};

const randomInt = (min: number, max: number): number => {
  return Math.floor(randomInRange(min, max));
};

const generateAge = (): string => {
  const type = Math.random();
  if (type < 0.3) return `${randomInt(1, 60)}m`;
  if (type < 0.6) return `${randomInt(1, 24)}h`;
  if (type < 0.9) return `${randomInt(1, 60)}s`;
  return `${randomInt(1, 30)}d`;
};

const generateBadges = (): TokenBadge[] => {
  const badges: TokenBadge[] = [];
  if (Math.random() > 0.7) badges.push({ type: 'bagholder', label: 'bagholder' });
  if (Math.random() > 0.8) badges.push({ type: 'verified' });
  return badges;
};

export const generateMockToken = (id: number, status: TokenStatus = 'new'): TokenPair => {
  const tokenInfo = TOKEN_NAMES[id % TOKEN_NAMES.length];
  const tokenId = `token-${id}`;
  
  // Get or initialize price history for this token
  if (!tokenPriceHistory.has(tokenId)) {
    const initialPrice = randomInRange(0.0001, 100);
    const initialChange = randomInRange(-50, 150);
    tokenPriceHistory.set(tokenId, {
      price: initialPrice,
      change: initialChange,
      timestamp: Date.now(),
    });
  }
  
  const history = tokenPriceHistory.get(tokenId)!;
  const marketCap = randomInRange(10000, 10000000);
  const liquidity = marketCap * randomInRange(0.1, 0.5);
  const volume24h = marketCap * randomInRange(0.05, 0.3);
  const fscore = randomInRange(0.0, 1.0).toFixed(2);
  
  return {
    id: tokenId,
    symbol: `${tokenInfo.symbol}${id > 6 ? id : ''}`,
    name: tokenInfo.name,
    image: tokenInfo.image,
    marketCap,
    liquidity,
    volume24h,
    price: history.price,
    priceChange24h: history.change,
    txns: {
      buys: randomInt(50, 500),
      sells: randomInt(30, 400),
    },
    holders: randomInt(100, 5000),
    age: generateAge(),
    badges: generateBadges(),
    fscore,
    links: {
      website: Math.random() > 0.5 ? `https://token${id}.com` : undefined,
      twitter: Math.random() > 0.3 ? `https://twitter.com/token${id}` : undefined,
      telegram: Math.random() > 0.6 ? `https://t.me/token${id}` : undefined,
    },
    status,
  };
};

export const generateMockTokens = (count: number, status: TokenStatus = 'new'): TokenPair[] => {
  return Array.from({ length: count }, (_, i) => generateMockToken(i, status));
};

// Function to update token prices realistically
export const updateTokenPrice = (tokenId: string, changePercent: number): void => {
  const history = tokenPriceHistory.get(tokenId);
  if (!history) return;

  const newPrice = history.price * (1 + changePercent / 100);
  const newChange = history.change + changePercent;
  
  tokenPriceHistory.set(tokenId, {
    price: Math.max(newPrice, 0.00001), // Prevent negative prices
    change: newChange,
    timestamp: Date.now(),
  });
};

// Function to get current price for a token
export const getTokenPrice = (tokenId: string): { price: number; change: number } | null => {
  return tokenPriceHistory.get(tokenId) || null;
};
