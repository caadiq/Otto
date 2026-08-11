import { app } from './app.js';
import { config } from './config/index.js';
import { connectDb } from './lib/db.js';
import { syncModels } from './models/index.js';

async function main() {
  await connectDb();
  await syncModels();
  app.listen(config.port, () => {
    console.log(`[otto] backend listening on :${config.port} (${config.nodeEnv})`);
  });
}

main().catch((err) => {
  console.error('[otto] 부팅 실패:', err);
  process.exit(1);
});
