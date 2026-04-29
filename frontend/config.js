// Fill in after running: npx hardhat run scripts/deploy.js --network sepolia
window.USER_PROFILE_ADDRESS = "0x72616088bC6Dd91061b42c9B0978B6D1532025a3";
window.GYM_COIN_ADDRESS     = "0x7BcE455F223eecA18165aa39505F252031b0f161";

window.USER_PROFILE_ABI = [
  "function register(string username, string email) external",
  "function getUser(address account) external view returns (string, string, address)",
  "function isRegistered(address account) external view returns (bool)",
  "event UserRegistered(address indexed account, string username, string email)"
];

window.GYM_COIN_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function balanceOf(address) view returns (uint256)",
  "function totalSupply() view returns (uint256)",
  "function owner() view returns (address)",
  "function sellRate() view returns (uint256)",
  "function buyRate() view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function buy(uint256 gcAmount) payable",
  "function sell(uint256 gcAmount)",
  "function setRates(uint256 sellRate, uint256 buyRate)",
  "event Bought(address indexed buyer, uint256 gcAmount, uint256 ethPaid)",
  "event Sold(address indexed seller, uint256 gcAmount, uint256 ethReceived)",
  "event RatesUpdated(uint256 sellRate, uint256 buyRate)",
  "event Transfer(address indexed from, address indexed to, uint256 value)"
];

// Sepolia chainId
window.SEPOLIA_CHAIN_ID_HEX = "0xaa36a7";
window.SEPOLIA_CHAIN_ID_DEC = 11155111;
