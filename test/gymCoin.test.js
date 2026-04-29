const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("GymCoin + UserProfile", function () {
  let gymCoin, userProfile, owner, alice, bob;
  const SELL = ethers.parseEther("0.001");
  const BUY = ethers.parseEther("0.0009");
  const SUPPLY = 1_000_000n;

  beforeEach(async () => {
    [owner, alice, bob] = await ethers.getSigners();

    const UP = await ethers.getContractFactory("UserProfile");
    userProfile = await UP.deploy();

    const GC = await ethers.getContractFactory("GymCoin");
    gymCoin = await GC.deploy(SUPPLY, SELL, BUY);
  });

  describe("UserProfile", () => {
    it("registers a user and retrieves info", async () => {
      await userProfile.connect(alice).register("alice", "alice@gym.io");
      const [u, e, addr] = await userProfile.getUser(alice.address);
      expect(u).to.equal("alice");
      expect(e).to.equal("alice@gym.io");
      expect(addr).to.equal(alice.address);
      expect(await userProfile.isRegistered(alice.address)).to.equal(true);
    });

    it("prevents double registration", async () => {
      await userProfile.connect(alice).register("alice", "a@b.c");
      await expect(
        userProfile.connect(alice).register("alice2", "a2@b.c")
      ).to.be.revertedWith("User already registered");
    });

    it("reverts getUser for unregistered", async () => {
      await expect(userProfile.getUser(bob.address)).to.be.revertedWith("User not registered");
    });
  });

  describe("GymCoin buy", () => {
    it("buys GC with correct ETH", async () => {
      const amount = 10n;
      await gymCoin.connect(alice).buy(amount, { value: SELL * amount });
      expect(await gymCoin.balanceOf(alice.address)).to.equal(amount * 10n ** 18n);
    });

    it("reverts on incorrect ETH amount", async () => {
      await expect(
        gymCoin.connect(alice).buy(10n, { value: SELL * 9n })
      ).to.be.revertedWith("Incorrect ETH amount");
    });

    it("reverts when owner has insufficient GC", async () => {
      const tooMuch = SUPPLY + 1n;
      await expect(
        gymCoin.connect(alice).buy(tooMuch, { value: SELL * tooMuch })
      ).to.be.revertedWith("Owner has insufficient GC");
    });
  });

  describe("GymCoin sell", () => {
    it("sells GC back for ETH", async () => {
      const amount = 10n;
      await gymCoin.connect(alice).buy(amount, { value: SELL * amount });

      // Owner refills contract liquidity for the payout.
      await owner.sendTransaction({ to: await gymCoin.getAddress(), value: BUY * amount });

      const before = await ethers.provider.getBalance(alice.address);
      const tx = await gymCoin.connect(alice).sell(amount);
      const rcpt = await tx.wait();
      const gas = rcpt.gasUsed * rcpt.gasPrice;
      const after = await ethers.provider.getBalance(alice.address);

      expect(after - before + gas).to.equal(BUY * amount);
      expect(await gymCoin.balanceOf(alice.address)).to.equal(0n);
    });

    it("reverts when selling more than balance", async () => {
      await expect(gymCoin.connect(alice).sell(1n)).to.be.revertedWith("Insufficient GC balance");
    });

    it("reverts when contract has insufficient ETH", async () => {
      const amount = 5n;
      await gymCoin.connect(alice).buy(amount, { value: SELL * amount });
      // ETH was forwarded to owner; contract has 0 → sell must revert.
      await expect(gymCoin.connect(alice).sell(amount)).to.be.revertedWith("Contract has insufficient ETH");
    });
  });

  describe("transfer", () => {
    it("transfers GC between users", async () => {
      await gymCoin.connect(alice).buy(10n, { value: SELL * 10n });
      await gymCoin.connect(alice).transfer(bob.address, 4n * 10n ** 18n);
      expect(await gymCoin.balanceOf(bob.address)).to.equal(4n * 10n ** 18n);
    });

    it("reverts on overspend", async () => {
      await expect(
        gymCoin.connect(alice).transfer(bob.address, 1n)
      ).to.be.reverted;
    });
  });

  describe("setRates", () => {
    it("only owner can update rates", async () => {
      await expect(
        gymCoin.connect(alice).setRates(SELL, BUY)
      ).to.be.revertedWithCustomError(gymCoin, "OwnableUnauthorizedAccount");
    });

    it("owner updates rates and emits event", async () => {
      const ns = ethers.parseEther("0.002");
      const nb = ethers.parseEther("0.0015");
      await expect(gymCoin.setRates(ns, nb))
        .to.emit(gymCoin, "RatesUpdated")
        .withArgs(ns, nb);
      expect(await gymCoin.sellRate()).to.equal(ns);
      expect(await gymCoin.buyRate()).to.equal(nb);
    });

    it("rejects buyRate > sellRate", async () => {
      await expect(
        gymCoin.setRates(BUY, SELL)
      ).to.be.revertedWith("sellRate must be >= buyRate");
    });
  });
});
