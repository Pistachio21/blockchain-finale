# blockchain-finale

The fields included in a block are:

1. Index - so we can keep track how many blocks are there
2. Timestamp - so we can know when the block was created/last edited
3. Transactions - so we can track transactions within that block
4. Previous hash - this is required for the validity of the blocks
5. Nonce - this is the number that stopped once the hash has been found
6. Mining duration - the time the block spent mining for its matching hash
7. Hash - this is the validator of the block, if it is edited, the block becomes invalid.

isValidChain() checks for if the blockchain is valid. It includes checkers such as if the block/s
exist, if the block's hash matches its calculation, and if the current block's previous hash matches with the previous block's hash.

I simulated a multi-miner race by making Block X start at Nonce 0, and Block Y at Nonce 1, then the mine method gets activated and the mining race begins. The mine method constantly mines the block until it finds its hash, it then returns its resulting hash and nonce. This is simulated using a loop. The loop will keep on going and incrementing, until the if statement of if the hash matches returns true. Once it returns true, it returns the resulting hash, and its nonce.

The fork scenario extends the longer block by mining another block, for example, when Node A has a longer blockchain, Node B adopts Node A's chain. This is resolved by checking the lengths of both chains, and when the lengths of the chains are uneven, the longer block's length is adopted by the shorter block, to make the shorter block, be at the same length as the longer block.

![alt text](image.png)
![alt text](image-1.png)