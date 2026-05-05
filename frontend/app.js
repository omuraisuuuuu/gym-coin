(() => {
  let provider, signer, account;
  let userProfile, gymCoin;
  let sellRate = 0n, buyRate = 0n;

  const $ = (id) => document.getElementById(id);
  const log = (msg, cls = "") => {
    const div = document.createElement("div");
    div.className = "log-entry " + cls;
    div.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
    $("log").prepend(div);
  };
  const errMsg = (e) => e?.shortMessage || e?.reason || e?.message || String(e);

  function setNetworkBadge(state, text) {
    const b = $("networkBadge");
    b.className = "badge badge-" + state;
    b.textContent = text;
  }

  async function ensureSepolia() {
    const net = await provider.getNetwork();
    if (Number(net.chainId) !== window.SEPOLIA_CHAIN_ID_DEC) {
      setNetworkBadge("err", "Wrong network");
      try {
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: window.SEPOLIA_CHAIN_ID_HEX }]
        });
        return false;
      } catch (e) {
        log("Please switch MetaMask to Sepolia testnet.", "log-err");
        return false;
      }
    }
    setNetworkBadge("ok", "Sepolia");
    return true;
  }

  async function connect() {
    if (!window.ethereum) {
      alert("MetaMask not found. Install it from https://metamask.io");
      return;
    }
    try {
      provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      account = accounts[0];

      const ok = await ensureSepolia();
      if (!ok) return;

      signer = await provider.getSigner();
      userProfile = new ethers.Contract(window.USER_PROFILE_ADDRESS, window.USER_PROFILE_ABI, signer);
      gymCoin = new ethers.Contract(window.GYM_COIN_ADDRESS, window.GYM_COIN_ABI, signer);

      $("connectBtn").classList.add("hidden");
      $("disconnectBtn").classList.remove("hidden");
      log("Connected: " + account, "log-ok");

      await loadAll();

      window.ethereum.on("accountsChanged", () => location.reload());
      window.ethereum.on("chainChanged", () => location.reload());
    } catch (e) {
      log("Connect failed: " + errMsg(e), "log-err");
    }
  }

  function disconnect() {
    account = null; signer = null; userProfile = null; gymCoin = null;
    $("connectBtn").classList.remove("hidden");
    $("disconnectBtn").classList.add("hidden");
    $("registerSection").classList.add("hidden");
    $("profileSection").classList.add("hidden");
    $("actionsSection").classList.add("hidden");
    setNetworkBadge("warn", "Not connected");
    log("Disconnected (UI only — revoke fully via MetaMask if needed).");
  }

  async function loadAll() {
    if (!account) return;
    try {
      const registered = await userProfile.isRegistered(account);
      if (!registered) {
        $("registerSection").classList.remove("hidden");
        $("profileSection").classList.add("hidden");
        $("actionsSection").classList.add("hidden");
        return;
      }
      $("registerSection").classList.add("hidden");
      $("profileSection").classList.remove("hidden");
      $("actionsSection").classList.remove("hidden");

      const [u, e, addr] = await userProfile.getUser(account);
      $("pUsername").textContent = u;
      $("pEmail").textContent = e;
      $("pAddress").textContent = addr;

      const bal = await gymCoin.balanceOf(account);
      $("pBalance").textContent = ethers.formatUnits(bal, 18) + " GC";

      sellRate = await gymCoin.sellRate();
      buyRate = await gymCoin.buyRate();
      $("pSellRate").textContent = ethers.formatEther(sellRate);
      $("pBuyRate").textContent = ethers.formatEther(buyRate);
      updateCostPreview();
    } catch (e) {
      log("Load failed: " + errMsg(e), "log-err");
    }
  }

  function updateCostPreview() {
    const buyN = BigInt(Math.floor(parseFloat($("buyAmount").value || "0")));
    const sellN = BigInt(Math.floor(parseFloat($("sellAmount").value || "0")));
    $("buyCost").textContent = ethers.formatEther(sellRate * buyN);
    $("sellReturn").textContent = ethers.formatEther(buyRate * sellN);
  }

  async function register() {
    const username = $("regUsername").value.trim();
    const email = $("regEmail").value.trim();
    if (!username || !email) { alert("Username and email required"); return; }
    try {
      log("Registering...");
      const tx = await userProfile.register(username, email);
      await tx.wait();
      log("Registered!", "log-ok");
      await loadAll();
    } catch (e) {
      log("Register failed: " + errMsg(e), "log-err");
    }
  }

  async function buy() {
    try {
      const amount = BigInt($("buyAmount").value || "0");
      if (amount <= 0n) { alert("Enter amount"); return; }
      const value = sellRate * amount;
      log(`Buying ${amount} GC for ${ethers.formatEther(value)} ETH...`);
      const tx = await gymCoin.buy(amount, { value });
      await tx.wait();
      log("Buy success", "log-ok");
      await loadAll();
    } catch (e) {
      log("Buy failed: " + errMsg(e), "log-err");
    }
  }

  async function sell() {
    try {
      const amount = BigInt($("sellAmount").value || "0");
      if (amount <= 0n) { alert("Enter amount"); return; }
      log(`Selling ${amount} GC...`);
      const tx = await gymCoin.sell(amount);
      await tx.wait();
      log("Sell success", "log-ok");
      await loadAll();
    } catch (e) {
      log("Sell failed: " + errMsg(e), "log-err");
    }
  }

  async function transferGC() {
    try {
      const to = $("trTo").value.trim();
      const amount = BigInt($("trAmount").value || "0");
      if (!ethers.isAddress(to)) { alert("Invalid recipient"); return; }
      if (amount <= 0n) { alert("Enter amount"); return; }
      const scaled = amount * 10n ** 18n;
      log(`Transferring ${amount} GC to ${to}...`);
      const tx = await gymCoin.transfer(to, scaled);
      await tx.wait();
      log("Transfer success", "log-ok");
      await loadAll();
    } catch (e) {
      log("Transfer failed: " + errMsg(e), "log-err");
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    $("connectBtn").addEventListener("click", connect);
    $("disconnectBtn").addEventListener("click", disconnect);
    $("registerBtn").addEventListener("click", register);
    $("refreshBtn").addEventListener("click", loadAll);
    $("buyBtn").addEventListener("click", buy);
    $("sellBtn").addEventListener("click", sell);
    $("transferBtn").addEventListener("click", transferGC);
    $("buyAmount").addEventListener("input", updateCostPreview);
    $("sellAmount").addEventListener("input", updateCostPreview);

    if (window.USER_PROFILE_ADDRESS === "0x0000000000000000000000000000000000000000") {
      log("Contracts not configured yet — deploy and update frontend/config.js", "log-err");
    }
  });
})();
