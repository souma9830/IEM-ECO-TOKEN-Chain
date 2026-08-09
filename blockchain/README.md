# ⛓️ GreenCoin Blockchain

> A custom ERC20 token called **GreenCoin (GC)** deployed on the **Polygon Amoy Testnet** — the reward currency for the Smart Waste Management System.

---

## 📖 Table of Contents

- [What Is This?](#what-is-this)
- [What Is a Blockchain Token?](#what-is-a-blockchain-token)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [The Smart Contract](#the-smart-contract)
- [How GreenCoin Works](#how-greencoin-works)
- [Deployment Flow](#deployment-flow)
- [Utility Scripts](#utility-scripts)
- [Environment Variables](#environment-variables)
- [Setup & Deployment Guide](#setup--deployment-guide)

---

## What Is This?

The blockchain component is a **smart contract** — a small program that lives permanently on the Polygon blockchain. It creates and manages the **GreenCoin (GC) token**.

When a student deposits waste and the system verifies it, the backend automatically calls this contract to **mint (create)** new tokens and send them to the student's crypto wallet.

When a student buys something from the marketplace, the backend calls this contract to **transfer** tokens from the admin's treasury to the vendor.

---

## What Is a Blockchain Token?

If you're new to blockchain, here's a simple explanation:

```
Traditional System:
  Bank → holds your money → you trust the bank

Blockchain Token:
  Smart Contract → holds the rules → everyone can verify → no single point of trust
```

> Think of GreenCoin like **reward points at a coffee shop**, but instead of the coffee shop keeping track in their private database, the record is stored on a **public, permanent ledger** that no one can tamper with.

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| **Solidity 0.8.20** | Programming language for smart contracts |
| **Hardhat** | Development framework (compile, test, deploy) |
| **OpenZeppelin Contracts** | Battle-tested, secure ERC20 base library |
| **ethers.js v6** | JavaScript library to interact with the blockchain |
| **Polygon Amoy Testnet** | The blockchain network where the contract is deployed |

---

## Project Structure

```
blockchain/
├── contracts/
│   └── GreenCoin.sol         ← The smart contract (the token definition)
├── scripts/
│   ├── deploy.js             ← Deploy the contract to the blockchain
│   ├── checkBalance.js       ← Check a wallet's GC token balance
│   ├── simulateReward.js     ← Test: mint tokens to a test address
│   └── getFullAddress.js     ← Get the full contract ABI + address info
├── artifacts/                ← Auto-generated after compilation (ABI files)
├── cache/                    ← Hardhat build cache
├── hardhat.config.js         ← Network configuration (Polygon Amoy)
└── .env                      ← Secret keys (never commit this!)
```

---

## The Smart Contract

**File:** `contracts/GreenCoin.sol`

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract GreenCoin is ERC20, Ownable {
    constructor(uint256 initialSupply) ERC20("GreenCoin", "GC") Ownable(msg.sender) {
        _mint(msg.sender, initialSupply * 10 ** decimals());
    }

    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount * 10 ** decimals());
    }
}
```

### Breaking It Down (Plain English)

| Line | What It Means |
|------|---------------|
| `ERC20` | Inherits standard token behaviour (balances, transfers, etc.) |
| `Ownable` | Only the **owner** (the deployer = admin backend wallet) can mint new tokens |
| `constructor` | Runs once when deployed — creates `initialSupply` tokens and gives them to the deployer |
| `mint(address to, uint256 amount)` | Creates new tokens and sends them to `to` — only the owner can call this |
| `onlyOwner` | Guard that rejects any call from a non-owner wallet |

### What is ERC20?
ERC20 is a **standard interface** that all tokens on Ethereum/Polygon follow. Because GreenCoin follows this standard, it can automatically be:
- Stored in any Ethereum-compatible wallet (like MetaMask)
- Transferred between addresses
- Checked for balance using standard tools

---

## How GreenCoin Works

```mermaid
graph TD
    A[Student deposits waste] --> B[Backend verifies via AI]
    B --> C{Valid deposit?}
    C -->|Yes| D[Backend calls GreenCoin.mint]
    C -->|No| E[Reject - no tokens]
    D --> F[Smart contract creates new GC tokens]
    F --> G[Tokens appear in student MetaMask wallet]

    H[Student goes to Marketplace] --> I[Clicks Buy on a product]
    I --> J[Backend calls GreenCoin.transfer]
    J --> K[Tokens move from Admin treasury to Vendor wallet]
    K --> L[Student DB points reduced]
    L --> M[Purchase complete]
```

### Token Flow Diagram

```
MINTING (Earning):
  [Admin Wallet]  ──mint()──>  [Student Wallet]
       ↑
  Called by backend when waste is verified

PURCHASING (Spending):
  [Admin Wallet]  ──transfer()──>  [Vendor Wallet]
       ↑
  Admin acts as treasury; student's DB points are reduced
```

> **Why does the Admin wallet send to Vendor instead of Student to Vendor?**
> This avoids the need for students to manually approve MetaMask transactions every time they buy something (which would be terrible UX). The backend acts as a trusted intermediary — the student's real GC balance can be rechecked at any time on-chain.

---

## Deployment Flow

```mermaid
flowchart TD
    A[Write GreenCoin.sol] --> B[npx hardhat compile]
    B --> C{Compilation successful?}
    C -->|Errors| D[Fix Solidity code]
    D --> B
    C -->|Success| E[ABI + Bytecode generated in artifacts/]
    E --> F[Configure .env with RPC_URL and PRIVATE_KEY]
    F --> G[npx hardhat run scripts/deploy.js --network amoy]
    G --> H[Script connects to Polygon Amoy via RPC]
    H --> I[Admin wallet signs and broadcasts deployment tx]
    I --> J[Blockchain confirms the transaction]
    J --> K[Contract deployed at a unique address]
    K --> L[Copy contract address to backend .env]
    L --> M[Backend can now mint and transfer GC tokens]
```

---

## Utility Scripts

### 1. `deploy.js` — Deploy the Contract

```bash
npx hardhat run scripts/deploy.js --network amoy
```

- Deploys the contract with an initial supply of **1,000,000 GC**
- Prints the contract address to terminal
- **Copy this address** into your backend `.env` as `CONTRACT_ADDRESS`

### 2. `checkBalance.js` — Check Token Balance

```bash
npx hardhat run scripts/checkBalance.js --network amoy
```

- Reads the GC balance of a specified wallet address
- Useful for verifying that rewards were sent correctly

### 3. `simulateReward.js` — Test Minting

```bash
npx hardhat run scripts/simulateReward.js --network amoy
```

- Mints a test amount of GC tokens to a test wallet
- Use this to verify your deployment is working before connecting the full system

### 4. `getFullAddress.js` — Get Contract Info

```bash
npx hardhat run scripts/getFullAddress.js --network amoy
```

- Displays the deployed contract address and ABI details

---

## Environment Variables

Create a `.env` file in the `blockchain/` directory:

```env
# The blockchain network endpoint (get this from Alchemy or Infura)
RPC_URL=https://polygon-amoy.g.alchemy.com/v2/YOUR_ALCHEMY_KEY

# The private key of the admin/deployer wallet
# ⚠️ NEVER share this or commit it to git!
PRIVATE_KEY=0xYourPrivateKeyHere
```

> ⚠️ **Security Warning:** Your `PRIVATE_KEY` is like the master password to your crypto wallet. Anyone who has it can spend all your tokens. Never put it in public code or share it.

---

## Setup & Deployment Guide

### Step 1: Install Dependencies

```bash
cd blockchain
npm install
```

### Step 2: Get a Polygon Amoy RPC URL

1. Go to [https://alchemy.com](https://alchemy.com) (free account)
2. Create a new app → Select **Polygon Amoy**
3. Copy the HTTPS endpoint URL
4. Add it to your `.env` as `RPC_URL`

### Step 3: Set Up Admin Wallet

1. Install [MetaMask](https://metamask.io/) browser extension
2. Create or use an existing wallet
3. Export the **private key** from MetaMask settings
4. Add it to `.env` as `PRIVATE_KEY`
5. Get some testnet MATIC (for gas fees) from the [Polygon Faucet](https://faucet.polygon.technology/)

### Step 4: Compile the Contract

```bash
npx hardhat compile
```

This generates the ABI file in `artifacts/contracts/GreenCoin.sol/GreenCoin.json`

### Step 5: Deploy

```bash
npx hardhat run scripts/deploy.js --network amoy
```

Output example:
```
Deploying GreenCoin with initial supply: 1000000
GreenCoin deployed to: 0xAbCd1234...
```

### Step 6: Update Backend

Copy the deployed contract address and add it to the backend `.env`:
```env
CONTRACT_ADDRESS=0xAbCd1234...  ← paste here
```

---

## Understanding the Polygon Network

```
Ethereum Mainnet (expensive, real money)
    └── Polygon (Layer 2, cheaper, faster)
            └── Polygon Amoy Testnet (FREE, for testing)
                    ↑
                We use this one
```

- **Mainnet** = Real money, real stakes
- **Testnet (Amoy)** = Fake MATIC tokens (free from faucet), perfect for development
- Transactions on Amoy usually confirm in **2–5 seconds**
- Gas fees are **fractions of a cent** on testnet

> When you're ready to go live with real users, switch `RPC_URL` in `.env` to a Polygon Mainnet URL. The smart contract code stays exactly the same.
