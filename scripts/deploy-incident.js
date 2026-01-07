const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying IncidentRecord contract...");

  const IncidentRecord = await hre.ethers.getContractFactory("IncidentRecord");
  const incidentRecord = await IncidentRecord.deploy();

  await incidentRecord.waitForDeployment();

  const address = await incidentRecord.getAddress();
  console.log(`✅ IncidentRecord deployed to: ${address}`);

  console.log(`\nAdd this to your .env file:`);
  console.log(`INCIDENT_CONTRACT=${address}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });