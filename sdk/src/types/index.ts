// Shared types for @clawingmoney/sdk

export type Cluster = "mainnet-beta" | "devnet" | "localnet";

export interface NetworkConfig {
  cluster:    Cluster;
  rpcUrl:     string;
  wsUrl?:     string;
}

export const NETWORKS: Record<Cluster, NetworkConfig> = {
  "mainnet-beta": {
    cluster: "mainnet-beta",
    rpcUrl:  "https://mainnet.helius-rpc.com/?api-key=YOUR_KEY",
    wsUrl:   "wss://mainnet.helius-rpc.com/?api-key=YOUR_KEY",
  },
  "devnet": {
    cluster: "devnet",
    rpcUrl:  "https://devnet.helius-rpc.com/?api-key=YOUR_KEY",
    wsUrl:   "wss://devnet.helius-rpc.com/?api-key=YOUR_KEY",
  },
  "localnet": {
    cluster: "localnet",
    rpcUrl:  "http://127.0.0.1:8899",
    wsUrl:   "ws://127.0.0.1:8900",
  },
};
