const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with:", deployer.address);
  console.log("Balance:", (await hre.ethers.provider.getBalance(deployer.address)).toString(), "wei");

  const UserProfile = await hre.ethers.getContractFactory("UserProfile");
  const userProfile = await UserProfile.deploy();
  await userProfile.waitForDeployment();
  const userProfileAddr = await userProfile.getAddress();
  console.log("UserProfile deployed at:", userProfileAddr);

  const initialSupply = 1_000_000n;
  const sellRate = hre.ethers.parseEther("0.001");
  const buyRate = hre.ethers.parseEther("0.0009");

  const GymCoin = await hre.ethers.getContractFactory("GymCoin");
  const gymCoin = await GymCoin.deploy(initialSupply, sellRate, buyRate);
  await gymCoin.waitForDeployment();
  const gymCoinAddr = await gymCoin.getAddress();
  console.log("GymCoin deployed at:    ", gymCoinAddr);

  console.log("\n=========================================");
  console.log("Paste into frontend/config.js:");
  console.log("=========================================");
  console.log(`window.USER_PROFILE_ADDRESS = "${userProfileAddr}";`);
  console.log(`window.GYM_COIN_ADDRESS     = "${gymCoinAddr}";`);
  console.log("=========================================\n");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
