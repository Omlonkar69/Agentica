const config = require("./config");
const { registerAgent, getAgentInfo, spawnChildAgent } = require("./identityService");
const { submitFeedback, getReputation } = require("./reputationService");

module.exports = {
  // Clients
  publicClient: config.publicClient,

  // Wallets
  agentA: config.agentA,
  agentB: config.agentB,
  judge: config.judge,
  agentB1: config.agentB1,

  // Identity functions
  registerAgent,
  getAgentInfo,
  spawnChildAgent,

  // Reputation functions
  submitFeedback,
  getReputation,
};