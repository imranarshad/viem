# viem-pk

**viem-pk** is a developer toolkit built on top of [viem](https://viem.sh) for crafting and sending **EIP-7702** transactions on Ethereum — with a clean, minimal API.

> 🔐 EIP-7702 lets your EOA temporarily behave like a smart contract wallet — no migration, no new address.

---

## 🚀 What is EIP-7702?

EIP-7702 (shipped in Ethereum's **Pectra upgrade**) allows an **Externally Owned Account (EOA)** to delegate execution to a smart contract for the duration of a single transaction — enabling smart wallet features without changing your address.

### ✅ Key Benefits

| Feature | Description |
|---|---|
| 🔁 **Batch Transactions** | Execute multiple calls in a single tx |
| ⛽ **Gas Sponsorship** | Let a third party pay gas on your behalf |
| 🔐 **Same Address** | EOA keeps its original address & history |
| 🔄 **Revocable** | Delegation is scoped to one transaction only |
| 🧩 **Composable** | Works with any contract you delegate to |

---

## 📦 Installation

```bash
git clone https://github.com/imranarshad/viem.git
cd viem
git checkout eip7702-demo
npm install
```

---

## ⚙️ Configuration

```bash
cp .env.example .env
```

Edit `.env`:

```env
PRIVATE_KEY=0xyour_private_key_here
RPC_URL=https://odyssey.ithaca.xyz
CONTRACT_ADDRESS=0xyour_batch_executor_contract_address
```

---

## ▶️ Run

```bash
node eip7702_transaction.mjs
```

---

## 🔄 How It Works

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

---

## 🌐 Supported Networks

| Network | Chain ID | RPC |
|---|---|---|
| Odyssey Testnet | `911867` | https://odyssey.ithaca.xyz |
| Ethereum Mainnet | `1` | Post-Pectra only |
| Anvil Local | `31337` | `http://127.0.0.1:8545` |
| Any EIP-7702 chain | — | Custom RPC |

---

## 🧪 Local Testing with Anvil

```bash
# Install Foundry
curl -L https://foundry.paradigm.xyz | bash
foundryup

# Start local node with Prague hardfork (EIP-7702 enabled)
anvil --hardfork prague

# Point your .env to local node
RPC_URL=http://127.0.0.1:8545
```

---

## 📁 Project Structure

```
viem-pk/
├── eip7702_transaction.mjs   # Main EIP-7702 transaction script
├── package.json               # Project config
├── .env.example               # Environment variable template
├── .gitignore                 # Ignores node_modules & .env
└── README.md                  # You are here
```

---

## 🛠️ Built With

- [viem](https://viem.sh) v2.47.4 — TypeScript Ethereum library
- [EIP-7702](https://eips.ethereum.org/EIPS/eip-7702) — Set EOA account code
- [Odyssey Testnet](https://odyssey.ithaca.xyz) — EIP-7702 enabled testnet

---

## 📜 License

MIT — feel free to use, fork, and extend.

---

## 👤 Author

**imranarshad** · [github.com/imranarshad](https://github.com/imranarshad)
