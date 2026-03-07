import SHA256 from "crypto-js/sha256";

const hashOk = (h: string) => h.startsWith("000");
const mine = (data: string, start: number) => {
  for (let n = start; ; n++) {
    const hash = SHA256(data + n).toString();
    if (hashOk(hash)) {
      return { data, hash, nonce: n };
    }
  }
};

const A = mine("Block X", 0);
const B = mine("Block Y", 1);
const winner = A.nonce < B.nonce ? "A" : "B";
console.log("Winner:", winner);
console.log("Miner A hash:", A.hash);
console.log("Miner B hash:", B.hash);

let nodeA = [{ data: "Genesis" }, A];
let nodeB = [{ data: "Genesis" }, B];

nodeA.push(mine("Next block", 0));

console.log("Before fork resolution:");
console.log("Node A:", nodeA.map(b => b.data));
console.log("Node B:", nodeB.map(b => b.data));

if (nodeA.length > nodeB.length) {
  nodeB = [...nodeA];
  console.log("Node B adopted Node A's longer chain");
} else if (nodeB.length > nodeA.length) {
  nodeA = [...nodeB];
  console.log("Node A adopted Node B's longer chain");
}

console.log("After fork resolution:");
console.log("Node B:", nodeB.map(b => b.data));
