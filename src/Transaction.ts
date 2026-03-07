export class Transaction {
  constructor(public sender: string, public receiver: string, public amount: number) {
    this.sender = sender;
    this.receiver = receiver;
    this.amount = amount;
  }
}
