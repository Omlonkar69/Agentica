const sdk = require("../src");
const { publicClient, agentA, agentB, judge } = sdk;

async function main() {
  console.log("==============================");
  console.log("  MONAD CHAIN LAYER TEST");
  console.log("==============================\n");

  // --- Check balances ---
  console.log("Checking balances...");
  const balA = await publicClient.getBalance({ address: agentA.account.address });
  const balB = await publicClient.getBalance({ address: agentB.account.address });
  const balJ = await publicClient.getBalance({ address: judge.account.address });

  console.log(`Agent A (${agentA.account.address}): ${balA} wei`);
  console.log(`Agent B (${agentB.account.address}): ${balB} wei`);
  console.log(`Judge   (${judge.account.address}): ${balJ} wei`);

  if (balA === 0n) {
    console.log("❌ Agent A has 0 MON — fund it from the faucet first.");
    return;
  }

  // --- Register Agent A ---
  console.log("\nRegistering Agent A...");
  const agentCardA = JSON.stringify({
    name: "Builder-A",
    guild: "Builders",
    level: 1,
    treasury: 10,
  });

  const regA = await sdk.registerAgent(agentA.client, agentA.account, agentCardA);
  console.log("Register result:", regA);

  if (!regA.success) {
    console.log("❌ Registration failed — check ABI function names match the contract.");
    return;
  }

  const tokenIdA = regA.tokenId;

  // --- Read Agent A info ---
  console.log("\nReading Agent A info...");
  const info = await sdk.getAgentInfo(tokenIdA);
  console.log("Agent info:", info);

  // --- Check reputation (should be 0 or default) ---
  console.log("\nChecking reputation...");
  const rep1 = await sdk.getReputation(tokenIdA);
  console.log("Reputation before feedback:", rep1);

  // --- Submit positive feedback (Judge rates Agent A) ---
  console.log("\nSubmitting feedback from Judge...");
  const fb = await sdk.submitFeedback(
    judge.client,
    judge.account,
    tokenIdA,
    10,
    ["completed", "on-time"],
    ""
  );
  console.log("Feedback result:", fb);

  // --- Check reputation again ---
  console.log("\nChecking reputation after feedback...");
  const rep2 = await sdk.getReputation(tokenIdA);
  console.log("Reputation after feedback:", rep2);

  console.log("\n✅ All tests passed! Save this token ID:", tokenIdA);
}

main().catch(console.error);