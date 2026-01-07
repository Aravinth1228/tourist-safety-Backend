const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying all contracts...\n");

  // Deploy DigitalID
  console.log("1️⃣ Deploying DigitalID...");
  const DigitalID = await hre.ethers.getContractFactory("DigitalID");
  const digitalID = await DigitalID.deploy();
  await digitalID.waitForDeployment();
  const digitalIDAddress = await digitalID.getAddress();
  console.log(`✅ DigitalID: ${digitalIDAddress}\n`);

  // Deploy IncidentRecord
  console.log("2️⃣ Deploying IncidentRecord...");
  const IncidentRecord = await hre.ethers.getContractFactory("IncidentRecord");
  const incidentRecord = await IncidentRecord.deploy();
  await incidentRecord.waitForDeployment();
  const incidentAddress = await incidentRecord.getAddress();
  console.log(`✅ IncidentRecord: ${incidentAddress}\n`);

  console.log("📝 Add these to your .env file:");
  console.log(`DIGITAL_ID_CONTRACT=${digitalIDAddress}`);
  console.log(`INCIDENT_CONTRACT=${incidentAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });