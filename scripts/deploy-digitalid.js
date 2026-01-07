const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying DigitalID contract...");

  const DigitalID = await hre.ethers.getContractFactory("DigitalID");
  const digitalID = await DigitalID.deploy();

  await digitalID.waitForDeployment();

  const address = await digitalID.getAddress();
  console.log(`✅ DigitalID deployed to: ${address}`);

  // Save address to .env
  console.log(`\nAdd this to your .env file:`);
  console.log(`DIGITAL_ID_CONTRACT=${address}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });