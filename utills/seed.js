const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seed() {
  // Seed product trends
  await prisma.product_trends.createMany({
    data: [
      { product_id: 1, event_type: 'create', metadata: { name: 'Laptop' }, created_at: new Date('2025-08-01') },
      { product_id: 1, event_type: 'update', metadata: { price: 900 }, created_at: new Date('2025-08-03') },
      { product_id: 2, event_type: 'create', metadata: { name: 'Phone' }, created_at: new Date('2025-08-05') },
    ],
  });

  // Seed visitor logs
  await prisma.visitor_logs.createMany({
    data: [
      { ip: '1.1.1.1', path: '/', user_agent: 'Chrome', created_at: new Date('2025-08-01') },
      { ip: '2.2.2.2', path: '/shop', user_agent: 'Firefox', created_at: new Date('2025-08-02') },
      { ip: '3.3.3.3', path: '/cart', user_agent: 'Edge', created_at: new Date('2025-08-05') },
    ],
  });

  console.log('✅ Seed data inserted');
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
