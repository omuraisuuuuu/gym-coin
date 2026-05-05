// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title GymCoin (GC) - ERC20 credits for a gym network
contract GymCoin is ERC20, Ownable, ReentrancyGuard {
    uint256 public sellRate;
    uint256 public buyRate;

    event Bought(address indexed buyer, uint256 gcAmount, uint256 ethPaid);
    event Sold(address indexed seller, uint256 gcAmount, uint256 ethReceived);
    event RatesUpdated(uint256 sellRate, uint256 buyRate);

    constructor(
        uint256 initialSupply,
        uint256 _sellRate,
        uint256 _buyRate
    ) ERC20("Gym Coin", "GC") Ownable(msg.sender) {
        require(_sellRate >= _buyRate, "sellRate must be >= buyRate");
        sellRate = _sellRate;
        buyRate = _buyRate;
        _mint(msg.sender, initialSupply * 10 ** decimals());
    }

    function buy(uint256 gcAmount) external payable nonReentrant {
        require(gcAmount > 0, "Amount must be > 0");
        uint256 cost = sellRate * gcAmount;
        require(msg.value == cost, "Incorrect ETH amount");

        uint256 scaled = gcAmount * 10 ** decimals();
        require(balanceOf(owner()) >= scaled, "Owner has insufficient GC");

        _transfer(owner(), msg.sender, scaled);

        emit Bought(msg.sender, gcAmount, msg.value);
    }

    function withdraw() external onlyOwner {
        uint256 bal = address(this).balance;
        require(bal > 0, "Nothing to withdraw");
        (bool ok, ) = payable(owner()).call{value: bal}("");
        require(ok, "Withdraw failed");
    }

    function sell(uint256 gcAmount) external nonReentrant {
        require(gcAmount > 0, "Amount must be > 0");
        uint256 scaled = gcAmount * 10 ** decimals();
        require(balanceOf(msg.sender) >= scaled, "Insufficient GC balance");

        uint256 ethAmount = buyRate * gcAmount;
        require(address(this).balance >= ethAmount, "Contract has insufficient ETH");

        _transfer(msg.sender, owner(), scaled);

        (bool ok, ) = payable(msg.sender).call{value: ethAmount}("");
        require(ok, "ETH transfer failed");

        emit Sold(msg.sender, gcAmount, ethAmount);
    }

    function setRates(uint256 _sellRate, uint256 _buyRate) external onlyOwner {
        require(_sellRate >= _buyRate, "sellRate must be >= buyRate");
        sellRate = _sellRate;
        buyRate = _buyRate;
        emit RatesUpdated(_sellRate, _buyRate);
    }

    receive() external payable {}
}
