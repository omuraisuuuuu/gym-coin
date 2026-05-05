const hre = require("hardhat");

async function main() {
  const [owner] = await hre.ethers.getSigners();
  console.log("Calling setRates as:", owner.address);

  const GymCoin = await hre.ethers.getContractFactory("GymCoin");
  const gymCoin = GymCoin.attach("0x2E5B9730F57e8A3d46975802746A0dddFD7d44A1");

  const newSellRate = hre.ethers.parseEther("0.002");   // 0.002 ETH per GC
  const newBuyRate = hre.ethers.parseEther("0.0015");    // 0.0015 ETH per GC

  console.log("Current sellRate:", hre.ethers.formatEther(await gymCoin.sellRate()));
  console.log("Current buyRate:", hre.ethers.formatEther(await gymCoin.buyRate()));
  console.log("Setting new rates...");

  const tx = await gymCoin.setRates(newSellRate, newBuyRate);
  await tx.wait();

  console.log("New sellRate:", hre.ethers.formatEther(await gymCoin.sellRate()));
  console.log("New buyRate:", hre.ethers.formatEther(await gymCoin.buyRate()));
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
