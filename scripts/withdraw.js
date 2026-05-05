const hre = require("hardhat");

async function main() {
  const [owner] = await hre.ethers.getSigners();
  const gymCoinAddr = "0x2E5B9730F57e8A3d46975802746A0dddFD7d44A1";

  const GymCoin = await hre.ethers.getContractAt("GymCoin", gymCoinAddr);
  const contractBal = await hre.ethers.provider.getBalance(gymCoinAddr);
  console.log("Contract balance:", hre.ethers.formatEther(contractBal), "ETH");

  console.log("Withdrawing...");
  const tx = await GymCoin.connect(owner).withdraw();
  await tx.wait();

  const afterBal = await hre.ethers.provider.getBalance(owner.address);
  const afterContract = await hre.ethers.provider.getBalance(gymCoinAddr);
  console.log("Owner balance after:", hre.ethers.formatEther(afterBal), "ETH");
  console.log("Contract balance after:", hre.ethers.formatEther(afterContract), "ETH");
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
