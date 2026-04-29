# Gym Credit Token System (Gym Coin – GC)

Blockchain-based gym credits running on **Sepolia testnet**. Users register, buy/sell GC for ETH, and transfer credits between wallets. Everything is on-chain — there is no backend or database, so no gym owner can tamper with balances.

## Stack
- Solidity 0.8.24 + OpenZeppelin (`ERC20`, `Ownable`, `ReentrancyGuard`)
- Hardhat (compile / test / deploy)
- Vanilla HTML + CSS + JS frontend with **ethers.js v6** via CDN
- MetaMask for wallet auth

## Project structure
```
final/
├── contracts/
│   ├── UserProfile.sol     # on-chain user registry
│   └── GymCoin.sol         # ERC-20 with buy/sell/setRates
├── scripts/deploy.js       # deploys both contracts to Sepolia
├── test/gymCoin.test.js    # unit tests + edge cases
├── frontend/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   └── config.js           # paste deployed addresses here
├── hardhat.config.js
├── package.json
├── .env.example
└── .gitignore
```

## Architecture: why no database
The spec requires a tamper-proof system. Storing profiles or balances in Supabase would mean an admin could edit them. Instead:
- User profile (username, email, address) → `UserProfile` contract
- GC balances → ERC-20 `GymCoin` contract
- Transaction history → Ethereum logs (events)

A backend would only add attack surface without adding security guarantees.

---

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```
Edit `.env`:
- `SEPOLIA_RPC_URL` — get one from [Infura](https://infura.io) or [Alchemy](https://alchemy.com)
- `PRIVATE_KEY` — a Sepolia-funded wallet (use a throwaway account; get test ETH from a Sepolia faucet)
- `ETHERSCAN_API_KEY` — optional, for contract verification

### 3. Compile
```bash
npx hardhat compile
```

### 4. Run tests
```bash
npx hardhat test
```
All buy/sell/transfer/setRates and edge-case tests should pass.

### 5. Deploy to Sepolia
```bash
npx hardhat run scripts/deploy.js --network sepolia
```
The script prints two addresses and a ready-to-paste snippet:
```
window.USER_PROFILE_ADDRESS = "0x...";
window.GYM_COIN_ADDRESS     = "0x...";
```

### 6. Wire up the frontend
Open `frontend/config.js` and replace the two zero-addresses with the values above.

### 7. Fund the contract for sells (optional but recommended)
The `buy()` function forwards ETH to the owner. To allow `sell()` payouts, the owner must send some ETH to the GymCoin contract address (just a normal MetaMask send — `receive()` accepts it).

### 8. Run the frontend
Either open `frontend/index.html` directly in a browser, or:
```bash
npx serve frontend
```

---

## Manual edge-case test plan

Connect with MetaMask on Sepolia, then verify:

| Test | Expected |
|---|---|
| Register the same wallet twice | Second tx reverts: "User already registered" |
| `getUser` for an unregistered address | Reverts: "User not registered" |
| Buy with wrong ETH amount | Reverts: "Incorrect ETH amount" |
| Buy more GC than the owner has | Reverts: "Owner has insufficient GC" |
| Sell more GC than you own | Reverts: "Insufficient GC balance" |
| Sell when contract has no ETH | Reverts: "Contract has insufficient ETH" |
| Transfer more than balance | ERC-20 reverts |
| `setRates` from non-owner wallet | `OwnableUnauthorizedAccount` |
| `setRates` with `buyRate > sellRate` | Reverts: "sellRate must be >= buyRate" |
| Connect on Ethereum Mainnet | UI prompts a switch to Sepolia |

---

## Security notes
- `ReentrancyGuard` on `buy` and `sell`.
- CEI (checks-effects-interactions) order in `sell`: GC moved before ETH sent.
- `Ownable` restricts `setRates` to the deployer.
- Invariant `sellRate >= buyRate` prevents arbitrage draining the contract.
- All `require` checks have explicit messages.
- Frontend never holds keys — MetaMask signs every tx.

---

## Push to Git

`.gitignore` already excludes `node_modules`, `.env`, `artifacts`, and `cache`, so it is safe to add everything:

```bash
git init
git add .
git commit -m "Initial commit: Gym Coin token system"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

If you set up SSH instead, use `git@github.com:<your-username>/<your-repo>.git` for the remote URL.
