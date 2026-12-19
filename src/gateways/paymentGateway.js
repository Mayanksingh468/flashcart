class PaymentGateway {
  async charge(_order) {
    throw new Error('charge() must be implemented by a PaymentGateway subclass');
  }
}

class MockPaymentGateway extends PaymentGateway {
  constructor({ failureRate = 0 } = {}) {
    super();
    this.failureRate = failureRate;
  }

  async charge(order) {
    if (Math.random() < this.failureRate) {
      const err = new Error('Simulated payment gateway failure');
      err.retryable = true;
      throw err;
    }

    return {
      transactionId: `mock_tx_${order._id}_${Date.now()}`,
      status: 'succeeded',
    };
  }
}

module.exports = { PaymentGateway, MockPaymentGateway };