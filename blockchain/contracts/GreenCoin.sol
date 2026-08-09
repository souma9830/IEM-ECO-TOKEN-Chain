// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract BIN2COIN is ERC20, Ownable {
    constructor(uint256 initialSupply) ERC20("BIN2COIN", "GC") Ownable(msg.sender) {
        _mint(msg.sender, initialSupply * 10 ** decimals());
    }

    /**
     * @dev Function to mint new tokens. Restricted to the owner (Backend/Admin).
     * @param to The address that will receive the minted tokens.
     * @param amount The amount of tokens to mint (will be multiplied by decimals).
     */
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount * 10 ** decimals());
    }
}
