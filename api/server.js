require("dotenv").config();
const express = require("express");
const cors = require("cors");
const sdk = require("../src");

const app = express();
app.use(cors());
app.use(express.json());

// Helper to pick wallet by name string
function getWallet(name) {
  const map = {
    A: sdk.agentA, B: sdk.agentB,
    Judge: sdk.judge, B1: sdk.agentB1,
  };
  return map[name] || sdk.agentA;
}

// POST /register
// Body: { agentKey: "A", agentCardURI: "{...}" }
app.post("/register", async (req, res) => {
  const { agentKey, agentCardURI } = req.body;
  const w = getWallet(agentKey);
  const result = await sdk.registerAgent(w.client, w.account, agentCardURI);
  res.json(result);
});

// GET /agent/:tokenId
app.get("/agent/:tokenId", async (req, res) => {
  const result = await sdk.getAgentInfo(req.params.tokenId);
  res.json(result);
});

// GET /reputation/:tokenId
app.get("/reputation/:tokenId", async (req, res) => {
  const result = await sdk.getReputation(req.params.tokenId);
  res.json(result);
});

// POST /feedback
// Body: { callerKey: "Judge", tokenId: "1", value: 10, tags: ["completed"], feedbackURI: "" }
app.post("/feedback", async (req, res) => {
  const { callerKey, tokenId, value, tags, feedbackURI } = req.body;
  const w = getWallet(callerKey);
  const result = await sdk.submitFeedback(w.client, w.account, tokenId, value, tags, feedbackURI || "");
  res.json(result);
});

// POST /spawn
// Body: { parentTokenId: "1", agentCardURI: "{...}" }
// Uses B1 wallet always (that's the child agent)
app.post("/spawn", async (req, res) => {
  const { parentTokenId, agentCardURI } = req.body;
  const result = await sdk.spawnChildAgent(
    parentTokenId,
    sdk.agentB1.client,
    sdk.agentB1.account,
    agentCardURI
  );
  res.json(result);
});

// GET /balance/:address  (for treasury display)
app.get("/balance/:address", async (req, res) => {
  try {
    const bal = await sdk.publicClient.getBalance({ address: req.params.address });
    res.json({ success: true, address: req.params.address, balance: bal.toString(), unit: "wei" });
  } catch (err) {
    res.json({ success: false, error: err.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\n🚀 Chain SDK API live at http://localhost:${PORT}`);
  console.log(`Agent A:  ${sdk.agentA.account.address}`);
  console.log(`Agent B:  ${sdk.agentB.account.address}`);
  console.log(`Judge:    ${sdk.judge.account.address}`);
  console.log(`Agent B1: ${sdk.agentB1.account.address}`);
});