const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Checking balance for:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "MATIC");

  if (balance === 0n) {
    console.log("Warning: You have 0 MATIC. You need some to pay for gas on Amoy.");
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
