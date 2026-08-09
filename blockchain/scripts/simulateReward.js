const hre = require("hardhat");

async function main() {
  console.log("--- Starting BIN2COIN Reward Simulation ---");

  const initialSupply = 1000;
  const BIN2COIN = await hre.ethers.deployContract("BIN2COIN", [initialSupply]);
  await BIN2COIN.waitForDeployment();
  const contractAddress = await BIN2COIN.getAddress();
  console.log("Contract deployed locally at:", contractAddress);

  const [admin, student] = await hre.ethers.getSigners();
  console.log("Admin (Contract Owner):", admin.address);
  console.log("Student Wallet:", student.address);

  let studentBalance = await BIN2COIN.balanceOf(student.address);
  console.log("Initial Student Balance:", hre.ethers.formatEther(studentBalance), "GC");

  console.log("\n[IoT Simulation] Student deposited 5kg of waste...");
  const rewardAmount = 50; // Let's say 10 GC per kg

  console.log(`[Backend] Minting ${rewardAmount} GC to student...`);
  const tx = await BIN2COIN.mint(student.address, rewardAmount);
  await tx.wait();

  // 5. Check Final Balance
  studentBalance = await BIN2COIN.balanceOf(student.address);
  console.log("Final Student Balance:", hre.ethers.formatEther(studentBalance), "GC");
  console.log("--- Simulation Complete! ---");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
