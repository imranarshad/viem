# EIP-7702 Transaction Demo with viem

## What is EIP-7702?
EIP-7702 (included in Ethereum's Pectra upgrade) allows an **EOA** to temporarily act as a **smart contract wallet** for a single transaction by delegating to a contract address.

### Key Benefits:
- 🔁 **Transaction Batching** — multiple calls in one tx
- ⛽ **Gas Sponsorship** — third party can pay gas
- 🔐 **No new address** — EOA keeps its address & history
- 🔄 **Revocable** — delegation ends after the tx

## Transaction Type
EIP-7702 introduces **transaction type `0x04`** with a new `authorizationList` field.

## Setup

```bash
npm install
cp .env.example .env
# Edit .env with your private key and contract address
```

## Run

```bash
node eip7702_transaction.mjs
```

## Supported Networks
- **Odyssey Testnet** (Chain ID: 911867) — https://odyssey.ithaca.xyz
- **Ethereum Mainnet** (post-Pectra)
- **Any EIP-7702 enabled chain**

## How it Works

```
EOA signs authorization → points to BatchExecutor contract
         ↓
Send tx type 0x04 with authorizationList
         ↓
EVM temporarily injects contract code into EOA context
         ↓
EOA executes batch of calls in a single transaction
         ↓
Delegation expires — EOA returns to normal
```
