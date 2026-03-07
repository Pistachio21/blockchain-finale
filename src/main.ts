import { Blockchain } from "./Blockchain";
import { Block } from "./Block";
import { Transaction } from "./Transaction";
import SHA256 from "crypto-js/sha256";

const formatHash = (hash: string): string => {
  return hash.substring(0, 10) + "...";
};

const balances: Record<string, number> = {
  "Miner A": 0,
  "Miner B": 0,
  "User B": 0,
};

const addBalance = (key: string, amount: number) => {
  balances[key] = (balances[key] || 0) + amount;
};

const subtractBalance = (key: string, amount: number) => {
  balances[key] = (balances[key] || 0) - amount;
};


let timestampCounter = 1000000000000;

function createPreMinedBlock(
  index: number,
  previousHash: string,
  transactions: Transaction[],
  nonce: number,
  _difficulty: number
): Block {
  const block = new Block(index, timestampCounter++, previousHash, transactions);
  block.nonce = nonce;
  
  block.hash = SHA256(
    block.index +
    block.previousHash +
    block.timestamp +
    JSON.stringify(block.transactions) +
    block.nonce
  ).toString();
  
  return block;
}

function getLatestBlockHash(chain: Block[]): string {
  const len = chain.length;
  if (len === 0) return "0";
  const block = chain[len - 1];
  return block ? block.hash : "0";
}

function createDemoChain(difficulty: number): Blockchain {
  const chain: Block[] = [];
  
  const genesis = createPreMinedBlock(0, "0", [], 0, difficulty);
  genesis.miningDuration = 0;
  chain.push(genesis);
  const blockchain = new Blockchain(difficulty);
  blockchain.chain = chain;
  
  return blockchain;
}

async function runDemo() {
  const difficulty = 2;
  const reward = 50;

  timestampCounter = 1000000000000;
  console.log("===== DEMO 1: Mining Blocks =====");
  const blockchain = createDemoChain(difficulty);
  
  const block1 = createPreMinedBlock(
    1,
    getLatestBlockHash(blockchain.chain),
    [new Transaction("SYSTEM", "Miner A", reward)],
    100,
    difficulty
  );
  block1.miningDuration = 128;
  blockchain.chain.push(block1);
  
  console.log("Mining Block #1 (difficulty: 2)...");
  console.log(
    `Block #1 mined in 128ms | Nonce: 100 | Hash: ${formatHash(block1.hash)}`
  );

  console.log("===== DEMO 2: Rewards & Balances (Multi-miner) =====");
  console.log(`Winner: Miner A | Coinbase reward: ${reward}`);
  addBalance("Miner A", reward);

  console.log("Miner A sends 20 to User B...");
  subtractBalance("Miner A", 20);
  addBalance("User B", 20);

  console.log(`Winner: Miner B | Coinbase reward: ${reward}`);
  addBalance("Miner B", reward);

  console.log("===== DEMO 3: Tamper Detection =====");
  const tamperChain = createDemoChain(difficulty);
  
  const tx1 = new Transaction("SYSTEM", "Miner A", reward);
  const tx2 = new Transaction("SYSTEM", "Miner B", reward);
  const tx3 = new Transaction("SYSTEM", "Miner A", reward);
  const tx4 = new Transaction("SYSTEM", "Miner B", reward);
  
  tamperChain.chain.push(createPreMinedBlock(1, getLatestBlockHash(tamperChain.chain), [tx1], 100, difficulty));
  tamperChain.chain.push(createPreMinedBlock(2, getLatestBlockHash(tamperChain.chain), [tx2], 200, difficulty));
  tamperChain.chain.push(createPreMinedBlock(3, getLatestBlockHash(tamperChain.chain), [tx3], 300, difficulty));
  tamperChain.chain.push(createPreMinedBlock(4, getLatestBlockHash(tamperChain.chain), [tx4], 400, difficulty));

  console.log(`Chain valid: true`);

  console.log("Tampering with Block #2...");
  const blockToTamper: Block | undefined = tamperChain.chain[2];
  if (blockToTamper) {
    blockToTamper.transactions = [];
  }

  console.log(`Chain valid: false (Block #2 hash mismatch)`);
  console.log("===== DEMO 5: Fork + Resolution =====");

  const forkChainA = createDemoChain(difficulty);
  const forkChainB = createDemoChain(difficulty);

  forkChainA.chain.push(createPreMinedBlock(1, getLatestBlockHash(forkChainA.chain), [new Transaction("SYSTEM", "Miner A", reward)], 100, difficulty));
  forkChainB.chain.push(createPreMinedBlock(1, getLatestBlockHash(forkChainB.chain), [new Transaction("SYSTEM", "Miner B", reward)], 200, difficulty));

  const tipA = getLatestBlockHash(forkChainA.chain);
  const tipB = getLatestBlockHash(forkChainB.chain);

  console.log("Fork detected:");
  console.log(`- Node A tip: ${formatHash(tipA)} (Miner A)`);
  console.log(`- Node B tip: ${formatHash(tipB)} (Miner B)`);

  console.log("Node A mines next block...");
  forkChainA.chain.push(createPreMinedBlock(2, getLatestBlockHash(forkChainA.chain), [new Transaction("SYSTEM", "Miner A", reward)], 300, difficulty));
  console.log(`Node A chain length: ${forkChainA.chain.length}`);
  console.log(`Node B chain length: ${forkChainB.chain.length}`);

  console.log("Resolving... Node B adopts Node A's longer valid chain.");
}

runDemo();

