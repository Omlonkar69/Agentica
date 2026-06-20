const { publicClient, REPUTATION_REGISTRY, ReputationABI } = require("./config");

// Submit feedback for an agent after a job or court ruling
// callerWalletClient + callerAccount = who is submitting (Judge, or another agent)
// tokenId = the agent receiving the feedback
// value   = a number like 10 (good job) or -5 (failed)
// tags    = array of strings e.g. ["completed", "on-time"]
// feedbackURI = optional link to extra data (can be empty string "")
async function submitFeedback(callerWalletClient, callerAccount, tokenId, value, tags, feedbackURI = "") {
  try {
    console.log(`Submitting feedback for token #${tokenId}: value=${value}, tags=${tags}`);

    const tag1 = tags[0] || "";
    const tag2 = tags[1] || "";
    const dummyHash = "0x0000000000000000000000000000000000000000000000000000000000000000";

    const txHash = await callerWalletClient.writeContract({
      address: REPUTATION_REGISTRY,
      abi: ReputationABI,
      functionName: "giveFeedback",   // Matches original ABI name
      args: [
        BigInt(tokenId),
        BigInt(value),
        0, // valueDecimals
        tag1,
        tag2,
        "", // endpoint
        feedbackURI,
        dummyHash // feedbackHash
      ],
      account: callerAccount,
    });

    console.log(`Tx sent: ${txHash}`);
    const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });
    console.log(`Confirmed in block: ${receipt.blockNumber}`);

    return { success: true, txHash, tokenId, value };
  } catch (err) {
    console.error("submitFeedback error:", err.message);
    return { success: false, error: err.message };
  }
}

// Get aggregated reputation score for an agent
async function getReputation(tokenId) {
  try {
    const id = BigInt(tokenId);

    // Fetch the client addresses that have submitted feedback for this agent
    const clients = await publicClient.readContract({
      address: REPUTATION_REGISTRY,
      abi: ReputationABI,
      functionName: "getClients",
      args: [id],
    });

    // If no client feedback exists yet, return default zero score representation
    if (!clients || clients.length === 0) {
      return {
        success: true,
        tokenId,
        score: "0",
        count: "0",
        decimals: 0
      };
    }

    const result = await publicClient.readContract({
      address: REPUTATION_REGISTRY,
      abi: ReputationABI,
      functionName: "getSummary",   // Matches original ABI name
      args: [id, clients, "", ""],
    });

    // result is [count, summaryValue, summaryValueDecimals]
    const count = result[0];
    const score = result[1];
    const decimals = result[2];

    return {
      success: true,
      tokenId,
      score: score.toString(),
      count: count.toString(),
      decimals: Number(decimals)
    };
  } catch (err) {
    console.error("getReputation error:", err.message);
    return { success: false, error: err.message };
  }
}

module.exports = { submitFeedback, getReputation };