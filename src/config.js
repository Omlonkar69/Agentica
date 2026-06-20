require("dotenv").config();
const { createPublicClient, createWalletClient, http } = require("viem");
const { privateKeyToAccount } = require("viem/accounts");

// Define Monad Testnet as a custom chain
const monadTestnet = {
  id: 10143,
  name: "Monad Testnet",
  network: "monad-testnet",
  nativeCurrency: { name: "MON", symbol: "MON", decimals: 18 },
  rpcUrls: {
    default: { http: [process.env.MONAD_RPC_URL] },
    public: { http: [process.env.MONAD_RPC_URL] },
  },
};

// Read-only client (for reading data, no wallet needed)
const publicClient = createPublicClient({
  chain: monadTestnet,
  transport: http(process.env.MONAD_RPC_URL),
});

// Helper to create a wallet client from a private key
function makeWalletClient(privateKey) {
  const account = privateKeyToAccount(privateKey);
  return {
    account,
    client: createWalletClient({
      account,
      chain: monadTestnet,
      transport: http(process.env.MONAD_RPC_URL),
    }),
  };
}

// Pre-built wallets for each agent
const agentA = makeWalletClient(process.env.AGENT_A_PRIVATE_KEY);
const agentB = makeWalletClient(process.env.AGENT_B_PRIVATE_KEY);
const judge = makeWalletClient(process.env.JUDGE_PRIVATE_KEY);
const agentB1 = makeWalletClient(process.env.AGENT_B1_PRIVATE_KEY);

// Contract addresses
const IDENTITY_REGISTRY = process.env.IDENTITY_REGISTRY;
const REPUTATION_REGISTRY = process.env.REPUTATION_REGISTRY;

// ABIs
const IdentityABI = require("./abis/IdentityRegistry.json");
const ReputationABI = require("./abis/ReputationRegistry.json");

module.exports = {
  publicClient,
  agentA, agentB, judge, agentB1,
  IDENTITY_REGISTRY, REPUTATION_REGISTRY,
  IdentityABI, ReputationABI,
  monadTestnet,
};