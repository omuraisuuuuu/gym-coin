// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title UserProfile - on-chain registry of gym users
/// @notice Stores username/email keyed by wallet address. One profile per wallet.
contract UserProfile {
    struct User {
        string username;
        string email;
        address account;
        bool exists;
    }

    mapping(address => User) private users;

    event UserRegistered(address indexed account, string username, string email);

    function register(string calldata username, string calldata email) external {
        require(!users[msg.sender].exists, "User already registered");
        require(bytes(username).length > 0, "Username required");
        require(bytes(email).length > 0, "Email required");

        users[msg.sender] = User({
            username: username,
            email: email,
            account: msg.sender,
            exists: true
        });

        emit UserRegistered(msg.sender, username, email);
    }

    function getUser(address account)
        external
        view
        returns (string memory username, string memory email, address wallet)
    {
        require(users[account].exists, "User not registered");
        User storage u = users[account];
        return (u.username, u.email, u.account);
    }

    function isRegistered(address account) external view returns (bool) {
        return users[account].exists;
    }
}
