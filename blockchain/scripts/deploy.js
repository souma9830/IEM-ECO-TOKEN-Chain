const hre = require("hardhat");

async function main() {
  const initialSupply = 1000000;
  console.log("Deploying BIN2COIN with initial supply:", initialSupply);

  const BIN2COIN = await hre.ethers.deployContract("BIN2COIN", [initialSupply], {
    gasLimit: 3000000,
  });

  await BIN2COIN.waitForDeployment();

  console.log(
    `BIN2COIN deployed to: ${BIN2COIN.target}`
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
