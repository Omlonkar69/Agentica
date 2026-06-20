const { publicClient, IDENTITY_REGISTRY, IdentityABI } = require("./config");

// Register a new agent — mints an identity NFT
// walletClient = one of agentA.client, agentB.client etc.
// account      = the matching .account object
// agentCardURI = a JSON metadata string or IPFS link describing the agent
async function registerAgent(walletClient, account, agentCardURI) {
  try {
    console.log(`Registering agent with URI: ${agentCardURI}`);

    const txHash = await walletClient.writeContract({
      address: IDENTITY_REGISTRY,
      abi: IdentityABI,
      functionName: "register",   // Matches the actual ABI function name
      args: [agentCardURI],
      account,
    });

    console.log(`Tx sent: ${txHash}`);

    // Wait for the transaction to be confirmed
    const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });
    console.log(`Confirmed in block: ${receipt.blockNumber}`);

    // Try to pull tokenId from the event logs if the contract emits one
    // (adjust event name to match your actual ABI)
    let tokenId = null;
    if (receipt.logs && receipt.logs.length > 0) {
      tokenId = receipt.logs[0].topics[3]
        ? BigInt(receipt.logs[0].topics[3]).toString()
        : "check-explorer";
    }

    return { success: true, tokenId, txHash };
  } catch (err) {
    console.error("registerAgent error:", err.message);
    return { success: false, error: err.message };
  }
}

// Read agent info by tokenId
async function getAgentInfo(tokenId) {
  try {
    // tokenURI gives the metadata link
    const uri = await publicClient.readContract({
      address: IDENTITY_REGISTRY,
      abi: IdentityABI,
      functionName: "tokenURI",    // ← standard ERC-721 function
      args: [BigInt(tokenId)],
    });

    // ownerOf tells us who owns the NFT
    const owner = await publicClient.readContract({
      address: IDENTITY_REGISTRY,
      abi: IdentityABI,
      functionName: "ownerOf",
      args: [BigInt(tokenId)],
    });

    return { success: true, tokenId, owner, uri };
  } catch (err) {
    console.error("getAgentInfo error:", err.message);
    return { success: false, error: err.message };
  }
}

// Spawn a child agent (mitosis) — same as registerAgent, different wallet
// parentTokenId is just stored in the metadata URI, no special contract call needed
async function spawnChildAgent(parentTokenId, childWalletClient, childAccount, agentCardURI) {
  console.log(`Spawning child of token #${parentTokenId}...`);
  // The agentCardURI should include: { "parent": parentTokenId, "name": "Builder-B1", ... }
  return registerAgent(childWalletClient, childAccount, agentCardURI);
}

module.exports = { registerAgent, getAgentInfo, spawnChildAgent };