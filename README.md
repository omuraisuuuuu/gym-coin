# Gym Credit Token System (Gym Coin – GC)

Blockchain-based gym credits running on **Sepolia testnet**. Users register, buy/sell GC for ETH, and transfer credits between wallets. Everything is on-chain — there is no backend or database, so no gym owner can tamper with balances.

## Stack
- Solidity 0.8.24 + OpenZeppelin (`ERC20`, `Ownable`, `ReentrancyGuard`)
- Hardhat (compile / test / deploy)
- Vanilla HTML + CSS + JS frontend with **ethers.js v6** via CDN
- MetaMask for wallet auth

## Project structure
```
gym-coin/
├── contracts/
│   ├── UserProfile.sol     # on-chain user registry
│   └── GymCoin.sol         # ERC-20 with buy/sell/setRates
├── scripts/
│   ├── deploy.js           # deploys both contracts to Sepolia
│   ├── fundContract.js     # funds contract for sell payouts
│   ├── setRates.js         # updates buy/sell rates
│   └── withdraw.js         # withdraws ETH from contract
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

## Prerequisites
- **Node.js 18+** and npm
- **MetaMask** browser extension with Sepolia testnet enabled
- **Sepolia testnet ETH** — get it from a [Sepolia faucet](https://cloud.google.com/application/web3/faucet/ethereum/sepolia)
- A funded **deployer wallet** (set its private key in `.env`)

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

### 5. Deploy to Sepolia
```bash
npx hardhat run scripts/deploy.js --network sepolia
```
The script prints two addresses. Replace the values in `frontend/config.js` with them.

### 6. Run the frontend
```bash
npx serve frontend
```
Open the printed URL in a browser with MetaMask installed.
