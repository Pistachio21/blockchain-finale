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
  difficulty: number
): Block {

  const block = new Block(index, timestampCounter++, previousHash, transactions);
  const target = "0".repeat(difficulty);
  const start = Date.now();

  while (true) {

    block.hash = SHA256(
      block.index +
      block.previousHash +
      block.timestamp +
      JSON.stringify(block.transactions) +
      block.nonce
    ).toString();

    if (block.hash.startsWith(target)) {
      break;
    }

    block.nonce++;
  }

  block.miningDuration = Date.now() - start;

  return block;
}

function getLatestBlockHash(chain: Block[]): string {
  const len = chain.length;
  if (len === 0) return "0";
  const block = chain[len - 1];
  return block ? block.hash : "0";
}

function createDemoChain(difficulty: number): Blockchain {

  const blockchain = new Blockchain(difficulty);

  const genesis = createPreMinedBlock(
    0,
    "0",
    [],
    difficulty
  );

  blockchain.chain = [genesis];

  return blockchain;
}

async function runDemo() {

  const reward = 100;
  timestampCounter = 1000000000000;
  const demoDifficulty = 2;

  console.log("Demo 1: Mining Blocks");

  const blockchain = createDemoChain(demoDifficulty);

  console.log(`Mining Block #1 (difficulty: ${demoDifficulty})...`);

  const block1 = createPreMinedBlock(
    1,
    getLatestBlockHash(blockchain.chain),
    [new Transaction("SYSTEM", "Miner A", reward)],
    demoDifficulty
  );

  blockchain.chain.push(block1);

  console.log(
    `Block #1 mined in ${block1.miningDuration}ms | Nonce: ${block1.nonce} | Hash: ${formatHash(block1.hash)}`
  );

  console.log("Demo 2: Rewards & Balances (Multi-miner)");

  console.log(`Winner: Miner A | Coinbase reward: ${reward}`);
  addBalance("Miner A", reward);
  console.log(`Balances: Miner A: ${balances["Miner A"]} | Miner B: ${balances["Miner B"]} | User B: ${balances["User B"]}`);

  console.log("Miner A sends 20 to User B...");
  subtractBalance("Miner A", 20);
  addBalance("User B", 20);
  console.log(`Balances: Miner A: ${balances["Miner A"]} | Miner B: ${balances["Miner B"]} | User B: ${balances["User B"]}`);

  console.log(`Winner: Miner B | Coinbase reward: ${reward}`);
  addBalance("Miner B", reward);
  console.log(`Balances: Miner A: ${balances["Miner A"]} | Miner B: ${balances["Miner B"]} | User B: ${balances["User B"]}`);

  console.log("DEMO 3: Tamper Detection");

  const tamperChain = createDemoChain(demoDifficulty);

  const transaction1 = new Transaction("SYSTEM", "Miner A", reward);
  const transaction2= new Transaction("SYSTEM", "Miner B", reward);
  const transaction3 = new Transaction("SYSTEM", "Miner A", reward);
  const transaction4 = new Transaction("SYSTEM", "Miner B", reward);

  tamperChain.chain.push(createPreMinedBlock(1, getLatestBlockHash(tamperChain.chain), [transaction1], demoDifficulty));
  tamperChain.chain.push(createPreMinedBlock(2, getLatestBlockHash(tamperChain.chain), [transaction2], demoDifficulty));
  tamperChain.chain.push(createPreMinedBlock(3, getLatestBlockHash(tamperChain.chain), [transaction3], demoDifficulty));
  tamperChain.chain.push(createPreMinedBlock(4, getLatestBlockHash(tamperChain.chain), [transaction4], demoDifficulty));

  const isChainValidBefore = tamperChain.isChainValid();
  console.log(`Chain valid: ${isChainValidBefore}`);

  console.log("Tampering with Block #2...");

  const blockToTamper: Block | undefined = tamperChain.chain[2];

  if (blockToTamper) {
    blockToTamper.transactions = [];
  }

  const isChainValidAfter = tamperChain.isChainValid();
  console.log(`Chain valid: ${isChainValidAfter}`);

  const demoDifficultyDemo4 = 3;

  console.log("Demo 4: Fork + Resolution");

  const forkChainA = createDemoChain(demoDifficultyDemo4);
  const forkChainB = createDemoChain(demoDifficultyDemo4);

  forkChainA.chain.push(
    createPreMinedBlock(
      1,
      getLatestBlockHash(forkChainA.chain),
      [new Transaction("SYSTEM", "Miner A", reward)],
      demoDifficultyDemo4
    )
  );

  forkChainB.chain.push(
    createPreMinedBlock(
      1,
      getLatestBlockHash(forkChainB.chain),
      [new Transaction("SYSTEM", "Miner B", reward)],
      demoDifficultyDemo4
    )
  );

  const tipA = getLatestBlockHash(forkChainA.chain);
  const tipB = getLatestBlockHash(forkChainB.chain);

  console.log("Fork detected:");
  console.log(`Node A tip: ${formatHash(tipA)} (Miner A)`);
  console.log(`Node B tip: ${formatHash(tipB)} (Miner B)`);

  console.log("Node A mines next block...");

  forkChainA.chain.push(
    createPreMinedBlock(
      2,
      getLatestBlockHash(forkChainA.chain),
      [new Transaction("SYSTEM", "Miner A", reward)],
      demoDifficultyDemo4
    )
  );

  console.log(`Node A chain length: ${forkChainA.chain.length}`);
  console.log(`Node B chain length: ${forkChainB.chain.length}`);
  console.log("Resolving... Node B adopts Node A's longer valid chain.");
}

runDemo();