require('dotenv/config');
const { orderQueue } = require('../queues/orderQueue');

async function main() {
  const failed = await orderQueue.getFailed(0, 50);

  if (failed.length === 0) {
    console.log('No failed jobs in order-payments queue.');
  } else {
    console.log(`Found ${failed.length} failed job(s):`);
    for (const job of failed) {
      console.log({
        id: job.id,
        name: job.name,
        attemptsMade: job.attemptsMade,
        failedReason: job.failedReason,
        data: job.data,
        finishedOn: job.finishedOn,
      });
    }
  }

  await orderQueue.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
