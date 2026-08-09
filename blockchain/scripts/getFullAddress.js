const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  const txCount = await hre.ethers.provider.getTransactionCount(deployer.address);
  
  if (txCount === 0) {
    console.log("No transactions found for this account.");
    return;
  }

  const address = hre.ethers.getCreateAddress({
    from: deployer.address,
    nonce: txCount - 1
  });
  console.log("FULL_CONTRACT_ADDRESS:" + address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
