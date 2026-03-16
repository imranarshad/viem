/**
 * EIP-7702 Transaction Demo using viem
 * =====================================
 * EIP-7702 allows an EOA (Externally Owned Account) to temporarily
 * behave like a smart contract wallet for a single transaction.
 *
 * Flow:
 *  1. EOA signs an "authorization" pointing to a delegate contract
 *  2. Transaction is sent with `authorizationList` field (tx type 0x04)
 *  3. EVM injects the contract's bytecode into the EOA's context
 *  4. EOA can now batch calls, sponsor gas, etc.
 *
 * This script targets Odyssey Testnet (EIP-7702 enabled) or any chain with EIP-7702 support.
 */

import {
  createWalletClient,
  createPublicClient,
  http,
  parseEther,
  defineChain,
  encodeFunctionData,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";

// ─── CONFIG ────────────────────────────────────────────────────────────────────
// Replace these with your actual values before running

const PRIVATE_KEY =
  "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"; // Anvil default test key #0

// A simple "BatchExecutor" contract deployed on the testnet.
// This contract must implement: execute(Call[] calldata calls)
// We use a well-known EIP-7702 batch executor for demo purposes.
const BATCH_EXECUTOR_CONTRACT = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045"; // replace with real deployed contract

// Odyssey Testnet — one of the first EIP-7702 enabled testnets
const odysseyTestnet = defineChain({
  id: 911867,
  name: "Odyssey Testnet",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://odyssey.ithaca.xyz"] },
  },
  blockExplorers: {
    default: { name: "Explorer", url: "https://odyssey-explorer.ithaca.xyz" },
  },
  testnet: true,
});

// ─── ACCOUNT SETUP ─────────────────────────────────────────────────────────────
const account = privateKeyToAccount(PRIVATE_KEY);

console.log("👛 EOA Address:", account.address);

// ─── CLIENTS ───────────────────────────────────────────────────────────────────
const walletClient = createWalletClient({
  account,
  chain: odysseyTestnet,
  transport: http(),
});

const publicClient = createPublicClient({
  chain: odysseyTestnet,
  transport: http(),
});

// ─── ABI for BatchExecutor contract ────────────────────────────────────────────
const BATCH_EXECUTOR_ABI = [
  {
    name: "execute",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "calls",
        type: "tuple[]",
        components: [
          { name: "to", type: "address" },
          { name: "value", type: "uint256" },
          { name: "data", type: "bytes" },
        ],
      },
    ],
    outputs: [],
  },
];

// ─── MAIN ──────────────────────────────────────────────────────────────────────
async function main() {
  console.log("\n📋 EIP-7702 Transaction Demo");
  console.log("=".repeat(50));

  // ── Step 1: Check EOA balance ────────────────────────────────────────────────
  const balance = await publicClient.getBalance({ address: account.address });
  console.log(`\n💰 Balance: ${balance} wei`);

  // ── Step 2: Sign EIP-7702 Authorization ─────────────────────────────────────
  console.log("\n🔏 Step 1: Signing EIP-7702 authorization...");
  console.log(`   Delegating EOA → ${BATCH_EXECUTOR_CONTRACT}`);

  const authorization = await walletClient.signAuthorization({
    contractAddress: BATCH_EXECUTOR_CONTRACT,
    executor: "self", // the EOA itself is the executor (self-sponsored)
  });

  console.log("   ✅ Authorization signed!");
  console.log("   Chain ID:", authorization.chainId);
  console.log("   Nonce:", authorization.nonce);
  console.log("   r:", authorization.r);
  console.log("   s:", authorization.s);
  console.log("   v:", authorization.v);

  // ── Step 3: Prepare batch calls ──────────────────────────────────────────────
  // Example: batch 2 ETH transfers in a single transaction
  const recipient1 = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"; // Anvil key #1
  const recipient2 = "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC"; // Anvil key #2

  const calls = [
    {
      to: recipient1,
      value: parseEther("0.001"),
      data: "0x",
    },
    {
      to: recipient2,
      value: parseEther("0.001"),
      data: "0x",
    },
  ];

  console.log("\n📦 Step 2: Preparing batch calls...");
  calls.forEach((call, i) => {
    console.log(`   Call ${i + 1}: Send ${call.value} wei → ${call.to}`);
  });

  // ── Step 4: Encode the batch execute calldata ────────────────────────────────
  const calldata = encodeFunctionData({
    abi: BATCH_EXECUTOR_ABI,
    functionName: "execute",
    args: [calls],
  });

  // ── Step 5: Send EIP-7702 transaction (type 0x04) ────────────────────────────
  console.log("\n🚀 Step 3: Sending EIP-7702 transaction (type 0x04)...");

  const txHash = await walletClient.sendTransaction({
    to: account.address,         // send to self — EOA now has contract code
    data: calldata,              // encoded batch execute call
    authorizationList: [authorization], // 🔑 This is what makes it EIP-7702!
  });

  console.log("\n✅ Transaction submitted!");
  console.log(`   Tx Hash: ${txHash}`);
  console.log(
    `   Explorer: https://odyssey-explorer.ithaca.xyz/tx/${txHash}`
  );

  // ── Step 6: Wait for receipt ─────────────────────────────────────────────────
  console.log("\n⏳ Waiting for confirmation...");
  const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });

  console.log("\n🎉 Transaction confirmed!");
  console.log("   Block:", receipt.blockNumber);
  console.log("   Status:", receipt.status === "success" ? "✅ Success" : "❌ Failed");
  console.log("   Gas used:", receipt.gasUsed.toString());
}

main().catch((err) => {
  console.error("\n❌ Error:", err.message);
  process.exit(1);
});
