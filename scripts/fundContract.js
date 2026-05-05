const hre = require("hardhat");

async function main() {
  const [owner] = await hre.ethers.getSigners();
  const gymCoinAddr = "0x2E5B9730F57e8A3d46975802746A0dddFD7d44A1";
  
  const ownerBal = await hre.ethers.provider.getBalance(owner.address);
  console.log("Owner balance:", hre.ethers.formatEther(ownerBal), "ETH");
  
  // Send most of the balance to the contract, keeping some for gas
  const amount = hre.ethers.parseEther("0.04");
  console.log("Sending", hre.ethers.formatEther(amount), "ETH to GymCoin contract...");
  
  const tx = await owner.sendTransaction({ to: gymCoinAddr, value: amount });
  await tx.wait();
  
  const contractBal = await hre.ethers.provider.getBalance(gymCoinAddr);
  console.log("Contract balance:", hre.ethers.formatEther(contractBal), "ETH");
  console.log("Remaining owner balance:", hre.ethers.formatEther(await hre.ethers.provider.getBalance(owner.address)), "ETH");
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
