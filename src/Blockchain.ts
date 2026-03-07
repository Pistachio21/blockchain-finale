import { Block } from "./Block";
import { Transaction } from "./Transaction";

export class Blockchain {
  chain: Block[];
  difficulty: number;
  miningReward: number;
  transactions: Transaction[];

  constructor(difficulty = 2, miningReward = 50) {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = difficulty;
    this.miningReward = miningReward;
    this.transactions = [];
  }

  //creates the genesis block
  createGenesisBlock() {
    const genesis = new Block(0, Date.now(), "0", []);
    genesis.miningDuration = 0;
    genesis.nonce = 0;
    return genesis;
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  createTransaction(sender: string, receiver: string, amount: number) {
    const transaction = new Transaction(sender, receiver, amount);
    this.transactions.push(transaction);
  }

  addBlock(
    minerAddress: string,
    onProgress?: (nonce: number, hash: string, elapsed: number) => void,
  ): Promise<Block> {
    return new Promise((resolve) => {
      const rewardTx = new Transaction(
        "SYSTEM",
        minerAddress,
        this.miningReward,
      );
      const blockTransactions = [...this.transactions, rewardTx];
      const latestBlock = this.getLatestBlock();
      if (!latestBlock) return Promise.resolve(undefined);
      const newBlock = new Block(
        this.chain.length,
        Date.now(),
        latestBlock.hash,
        blockTransactions,
      );

      let blockAdded = false;

      newBlock.mineBlock(this.difficulty, (nonce, hash, elapsed) => {
        if (onProgress) {
          onProgress(nonce, hash, elapsed || 0);
        } else {
          console.log("Mining...");
          console.log(`Block ${newBlock.index} mined in: ${elapsed} ms`);
        }
        const target = Array(this.difficulty + 1).join("0");
        if (hash.substring(0, this.difficulty) === target && !blockAdded) {
          blockAdded = true;
          this.chain.push(newBlock);
          resolve(newBlock);
          this.transactions = [];
        }
      });
    });
  }

  private formatHash(hash: string): string {
    return hash.substring(0, 10) + "...";
  }

  //checks if the chain is valid by checking its hash, 
  //and the block's and the blocks before it's previous hash
  isChainValid(): boolean {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      if (!currentBlock || !previousBlock) {
        console.log(`Block ${i} or Block ${i-1} is missing.`);
        return false;
      }

      if (currentBlock.hash !== currentBlock.calculateHash()) {
       console.log(`Block ${currentBlock.index} failed validation.`);
       console.log("Reason: Block hash does not match calculated hash.");
       console.log("Stored Hash:", this.formatHash(currentBlock.hash));
       console.log("Calculated Hash:", this.formatHash(currentBlock.calculateHash()));
        return false;
      }
      if (currentBlock.previousHash !== previousBlock.hash) {
       console.log(`Block ${currentBlock.index} failed validation.`);
       console.log("Reason: previousHash does not match the previous block's hash.");
       console.log("Expected:", this.formatHash(previousBlock.hash));
       console.log("Found:", this.formatHash(currentBlock.previousHash));
        return false;
      }
    }
    console.log("Blockchain is valid.");
    return true;
  }

  updateDifficulty(difficulty: number): void {
    this.difficulty = difficulty;
  }

  raceMine(
    minerA: string,
    minerB: string,
    onProgress?: (miner: string, nonce: number, hash: string, elapsed: number) => void,
  ): Promise<{ winner: string; block: Block }> {
    return new Promise((resolve) => {
      const rewardTxA = new Transaction("SYSTEM", minerA, this.miningReward);
      const rewardTxB = new Transaction("SYSTEM", minerB, this.miningReward);
      const latestBlock = this.getLatestBlock();
      if (!latestBlock || this.chain.length === 0) {
        const genesisBlock = this.createGenesisBlock();
        resolve({ winner: "", block: genesisBlock });
        return;
      }

      const target = Array(this.difficulty + 1).join("0");
      const startTime = Date.now();
      let miningComplete = false;
      let winner: string = "";

      const blockA = new Block(
        this.chain.length,
        Date.now(),
        latestBlock.hash,
        [...this.transactions, rewardTxA],
      );
      const blockB = new Block(
        this.chain.length,
        Date.now(),
        latestBlock.hash,
        [...this.transactions, rewardTxB],
      );

      const mineTick = () => {
        if (miningComplete) return;

        const elapsed = Date.now() - startTime;
        for (let i = 0; i < 5 && !miningComplete; i++) {
          blockA.nonce += 2;
          blockA.hash = blockA.calculateHash();

          if (onProgress) {
            onProgress(minerA, blockA.nonce, blockA.hash, elapsed);
          }

          if (blockA.hash.substring(0, this.difficulty) === target) {
            miningComplete = true;
            winner = minerA;
            blockA.miningDuration = elapsed;
            this.chain.push(blockA);
            this.transactions = [];
            resolve({ winner, block: blockA });
            return;
          }
        }

        if (blockB.nonce === 0) blockB.nonce = 1;
        for (let i = 0; i < 5 && !miningComplete; i++) {
          blockB.nonce += 2;
          blockB.hash = blockB.calculateHash();

          if (onProgress) {
            onProgress(minerB, blockB.nonce, blockB.hash, elapsed);
          }

          if (blockB.hash.substring(0, this.difficulty) === target) {
            miningComplete = true;
            winner = minerB;
            blockB.miningDuration = elapsed;
            this.chain.push(blockB);
            this.transactions = [];
            resolve({ winner, block: blockB });
            return;
          }
        }
        setTimeout(mineTick, 0);
      };
      mineTick();
    });
  }
}
