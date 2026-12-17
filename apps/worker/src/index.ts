import pino from 'pino';

const log = pino({ name: 'aldetic-worker', level: process.env.LOG_LEVEL ?? 'info' });

/**
 * Worker Lot 0 : squelette.
 * Les files BullMQ (médias, indexation, builds, sandbox) seront ajoutées aux lots concernés.
 * BLOQUÉ sans REDIS_URL : le worker démarre en mode inerte et le signale clairement.
 */
async function main() {
  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) {
    log.warn(
      { status: 'BLOQUÉ', reason: 'REDIS_URL absent' },
      'Worker inerte: aucune file active. Configurer REDIS_URL pour activer les jobs.',
    );
    return;
  }

  // Import dynamique pour éviter de charger bullmq/ioredis quand non configuré.
  const { Worker } = await import('bullmq');
  const { Redis } = await import('ioredis');
  const connection = new Redis(redisUrl, { maxRetriesPerRequest: null });

  const worker = new Worker(
    'aldetic-system',
    async (job) => {
      log.info({ jobId: job.id, name: job.name }, 'job received (no-op)');
      return { ok: true };
    },
    { connection },
  );

  worker.on('failed', (job, err) => {
    log.error({ jobId: job?.id, err }, 'job failed');
  });

  log.info('Worker démarré (file: aldetic-system)');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
