import SHA256 from 'crypto-js/sha256';
import { Transaction } from './Transaction';

export class Block {
  index: number;
  timestamp: number;
  transactions: Transaction[];
  previousHash: string;
  nonce: number;
  miningDuration: number;
  hash: string;

  constructor(index: number, timestamp: number, previousHash: string = '', 
    transactions: Transaction[]) {
    this.index = index;
    this.timestamp = timestamp;
    this.previousHash = previousHash;
    this.nonce = 0;
    this.transactions = transactions;
    this.miningDuration = 0;
    this.hash = this.calculateHash();
  }


  //calculates the hash of the block, and returns its information such as block number,
  //previous hash, nonce, etc.
  calculateHash() {
    return SHA256(
      this.index +
      this.previousHash +
      this.timestamp +
      JSON.stringify(this.transactions) +
      this.nonce
    ).toString();
  }


  //mines the block, finding its nonce, hash and time elapsed
  mineBlock(difficulty: number, onProgress: (nonce: number, hash: string, elapsed: number) => void) {
    const target = Array(difficulty + 1).join('0');
    let miningComplete = false;
    const startTime = Date.now();
    
    const mineTick = () => {
      if (miningComplete) return;
      
      const hashesPerTick = difficulty === 1 ? 3 : difficulty === 2 ? 2 : 1;
      
      for (let i = 0; i < hashesPerTick; i++) {
        this.nonce++;
        this.hash = this.calculateHash();
        
        if (this.hash.substring(0, difficulty) === target) {
          miningComplete = true;
          this.miningDuration = Date.now() - startTime;
          onProgress(this.nonce, this.hash, this.miningDuration);
          return;
        }
      }
      
      const elapsed = Date.now() - startTime;
      onProgress(this.nonce, this.hash, elapsed);
      setTimeout(mineTick, 0);
    };
    
    mineTick();
  }
}
