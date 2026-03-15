// lib/mock-data.ts
// All mock data for the vault UI — swap these for real on-chain calls later

export const MOCK_VAULT = {
  tvl:            2_412_800,       // USD
  nav:            1.0423,          // USDC per share
  navChange24h:   +0.31,           // %
  apy7d:          18.7,
  apy30d:         21.2,
  totalShares:    2_315_487,
  isPaused:       false,
  lastRebalance:  new Date(Date.now() - 14 * 60 * 1000), // 14 min ago
  nextRebalance:  new Date(Date.now() + 1 * 60 * 1000),  // 1 min from now
};

export const MOCK_ALLOCATION = [
  { name: 'Stable Yield',             target: 40, actual: 41.2, apy: 12.4, color: '#ff3c3c', protocol: 'Kamino' },
  { name: 'Agent Economy Tokens',     target: 35, actual: 33.7, apy: 28.6, color: '#00e5ff', protocol: 'Jupiter' },
  { name: 'Revenue-Generating Assets',target: 25, actual: 25.1, apy: 19.3, color: '#ff7a00', protocol: 'Drift'   },
];

export const MOCK_USER = {
  connected:    true,
  address:      '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
  shares:       1_248.32,
  shareValue:   1300.62,       // USD
  deposited:    1_200.00,      // USD (cost basis)
  pnl:          100.62,        // USD
  pnlPct:       8.39,          // %
  lastDeposit:  new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
};

export const MOCK_NAV_HISTORY = Array.from({ length: 30 }, (_, i) => {
  const date = new Date();
  date.setDate(date.getDate() - (29 - i));
  const base = 1.000;
  const noise = (Math.sin(i * 0.8) * 0.008) + (i * 0.0014);
  return {
    date:  date.toISOString().slice(0, 10),
    nav:   parseFloat((base + noise).toFixed(4)),
    tvl:   parseFloat((1_800_000 + i * 21_000 + Math.sin(i) * 50_000).toFixed(0)),
  };
});

export const MOCK_TRANSACTIONS = [
  { type: 'deposit',  amount: 1200,  shares: 1200.00, nav: 1.0000, time: new Date(Date.now() - 7  * 24 * 3600 * 1000), tx: '3xKXtg...a83T' },
  { type: 'rebalance',amount: null,  shares: null,    nav: 1.0182, time: new Date(Date.now() - 5  * 24 * 3600 * 1000), tx: '5mNPqr...b7Wv' },
  { type: 'rebalance',amount: null,  shares: null,    nav: 1.0298, time: new Date(Date.now() - 3  * 24 * 3600 * 1000), tx: '8vQRst...c2Yx' },
  { type: 'rebalance',amount: null,  shares: null,    nav: 1.0391, time: new Date(Date.now() - 1  * 24 * 3600 * 1000), tx: '2kLMno...d9Zu' },
  { type: 'rebalance',amount: null,  shares: null,    nav: 1.0423, time: new Date(Date.now() - 14 * 60  * 1000),       tx: '6pHIjk...e4Av' },
];

export const MOCK_TOKEN = {
  price:          0.0842,
  supply:         100_000_000,
  burned:         142_800,
  circulatingPct: 99.86,
  holders:        1_247,
  marketCap:      8_420_000,
};
