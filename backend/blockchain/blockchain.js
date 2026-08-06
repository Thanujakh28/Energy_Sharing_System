const Block = require("./block");

class Blockchain {
  constructor() {
    this.chain = [this.createGenesisBlock()];
  }

  createGenesisBlock() {
    return new Block(
      0,
      new Date().toISOString(),
      {
        message: "Genesis Block",
      },
      "0"
    );
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  addBlock(transaction) {
    const previous = this.getLatestBlock();

    const block = new Block(
      this.chain.length,
      new Date().toISOString(),
      transaction,
      previous.hash
    );

    this.chain.push(block);

    return block;
  }

  isValid() {
    for (let i = 1; i < this.chain.length; i++) {

      const current = this.chain[i];
      const previous = this.chain[i - 1];

      if (current.hash !== current.calculateHash()) {
        return false;
      }

      if (current.previousHash !== previous.hash) {
        return false;
      }
    }

    return true;
  }
}

module.exports = new Blockchain();