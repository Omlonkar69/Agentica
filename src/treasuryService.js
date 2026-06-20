const { ethers } = require('ethers');
const config = require('./config');

// Stateful balances for mock mode
const mockBalances = new Map();
const DEFAULT_MOCK_BALANCE = "1000.0"; // default 1000 MON

/**
 * Gets the native MON balance of an address
 * @param {string} address - The Ethereum address to query
 * @returns {Promise<string>} - The MON balance as a string
 */
async function getBalance(address) {
  if (!address) {
    throw new Error("address is required");
  }

  const normAddress = address.toLowerCase();

  if (config.isMock) {
    if (mockBalances.has(normAddress)) {
      return mockBalances.get(normAddress);
    }
    return DEFAULT_MOCK_BALANCE;
  }

  try {
    const balanceWei = await config.provider.getBalance(address);
    return ethers.formatEther(balanceWei);
  } catch (error) {
    console.error(`Error checking balance for address ${address}:`, error);
    throw error;
  }
}

/**
 * Transfers native MON token from the configured wallet to another address
 * @param {string} to - Recipient address
 * @param {string|number} amount - Amount of MON to transfer
 * @returns {Promise<object>} - Transaction receipt or simulation result
 */
async function transferMON(to, amount) {
  if (!to || amount === undefined) {
    throw new Error("recipient address (to) and amount are required");
  }

  const amountStr = amount.toString();
  if (isNaN(parseFloat(amountStr)) || parseFloat(amountStr) <= 0) {
    throw new Error("amount must be a valid positive number");
  }

  if (config.isMock) {
    const fromAddress = config.wallet ? config.wallet.address.toLowerCase() : "0x0000000000000000000000000000000000000000";
    const recipientNorm = to.toLowerCase();

    // Setup initial mock balances
    let senderBal = parseFloat(mockBalances.has(fromAddress) ? mockBalances.get(fromAddress) : DEFAULT_MOCK_BALANCE);
    let recipientBal = parseFloat(mockBalances.has(recipientNorm) ? mockBalances.get(recipientNorm) : DEFAULT_MOCK_BALANCE);
    const amountVal = parseFloat(amountStr);

    if (senderBal < amountVal) {
      throw new Error(`Insufficient simulated balance. Have ${senderBal} MON, requested ${amountVal} MON.`);
    }

    // Update stateful balances
    senderBal -= amountVal;
    recipientBal += amountVal;

    mockBalances.set(fromAddress, senderBal.toFixed(4));
    mockBalances.set(recipientNorm, recipientBal.toFixed(4));

    return {
      success: true,
      mode: "simulation",
      from: fromAddress,
      to: recipientNorm,
      amount: amountStr,
      senderRemainingBalance: senderBal.toFixed(4),
      transactionHash: `0xmocktxhash${Math.random().toString(16).substring(2, 10)}`
    };
  }

  try {
    if (!config.wallet) {
      throw new Error("Wallet is not configured for signing transactions");
    }

    const tx = await config.wallet.sendTransaction({
      to: to,
      value: ethers.parseEther(amountStr)
    });

    const receipt = await tx.wait();
    return {
      success: true,
      mode: "live",
      transactionHash: tx.hash,
      blockNumber: receipt.blockNumber,
      receipt
    };
  } catch (error) {
    console.error("Error executing transferMON:", error);
    throw error;
  }
}

module.exports = {
  getBalance,
  transferMON,
  // Export mock store for testing purposes
  _mockBalances: mockBalances
};
