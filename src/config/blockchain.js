const { ethers } = require('ethers');
const DigitalIDJson = require('../../artifacts/contracts/DigitalID.sol/DigitalID.json');
const IncidentRecordJson = require('../../artifacts/contracts/IncidentRecord.sol/IncidentRecord.json');

// Provider setup
const getProvider = () => {
  const network = process.env.BLOCKCHAIN_NETWORK || 'sepolia';
  const infuraUrl = `https://${network}.infura.io/v3/${process.env.INFURA_API_KEY}`;
  return new ethers.JsonRpcProvider(infuraUrl);
};

// Wallet setup
const getWallet = () => {
  const provider = getProvider();
  return new ethers.Wallet(process.env.PRIVATE_KEY, provider);
};

// Contract instances
const getDigitalIDContract = () => {
  const wallet = getWallet();
  return new ethers.Contract(
    process.env.DIGITAL_ID_CONTRACT,
    DigitalIDJson.abi,
    wallet
  );
};

const getIncidentContract = () => {
  const wallet = getWallet();
  return new ethers.Contract(
    process.env.INCIDENT_CONTRACT,
    IncidentRecordJson.abi,
    wallet
  );
};

module.exports = {
  getProvider,
  getWallet,
  getDigitalIDContract,
  getIncidentContract,
};