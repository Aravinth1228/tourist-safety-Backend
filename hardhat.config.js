require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

// Safety check (optional but recommended)
if (!process.env.SEPOLIA_RPC_URL) {
  throw new Error("❌ SEPOLIA_RPC_URL missing in .env");
}

module.exports = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
      viaIR: true,
    },
  },

  networks: {
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL, // ✅ INFURA LINK USED HERE
      accounts: [
        process.env.PRIVATE_KEY,
        process.env.USER2_PRIVATE_KEY,
      ].filter(Boolean),
      chainId: 11155111,
      timeout: 200000, // ⬅️ avoids RPC timeout issues
    },

    mainnet: {
      url: process.env.MAINNET_RPC_URL,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 1,
      timeout: 200000,
    },
  },

  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY,
  },
};
