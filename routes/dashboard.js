const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

function generateBuckets(startDate, endDate, bucket) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const buckets = [];
  let current = new Date(start);

  while (current <= end) {
    let next;
    if (bucket === 'day') {
      next = new Date(current);
      next.setDate(next.getDate() + 1);
    } else if (bucket === 'week') {
      next = new Date(current);
      next.setDate(next.getDate() + 7);
    } else {
      next = new Date(current);
      next.setMonth(next.getMonth() + 1);
    }

    buckets.push({
      startDate: new Date(current),
      endDate: new Date(Math.min(next - 1, end)),
      count: 0,
    });
    current = next;
  }
  return buckets;
}

async function aggregateData(table, startDate, endDate, bucket) {
  const rows = await prisma[table].findMany({
    where: {
      created_at: {
        gte: new Date(startDate),
        lte: new Date(endDate),
      },
    },
    select: { created_at: true },
  });

  const buckets = generateBuckets(startDate, endDate, bucket);

  rows.forEach((row) => {
    const ts = new Date(row.created_at);
    for (let b of buckets) {
      if (ts >= b.startDate && ts <= b.endDate) {
        b.count++;
        break;
      }
    }
  });

  return buckets.map((b) => ({
    startDate: b.startDate.toISOString().slice(0, 10),
    endDate: b.endDate.toISOString().slice(0, 10),
    count: b.count,
  }));
}

// Products endpoint
router.get('/dashboard/products', async (req, res) => {
  try {
    const { startDate, endDate, bucket = 'day' } = req.query;
    const s = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const e = endDate || new Date();

    const data = await aggregateData('product_trends', s, e, bucket);
    res.json({ bucket, startDate: s, endDate: e, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal error' });
  }
});

// Visitors endpoint
router.get('/dashboard/visitors', async (req, res) => {
  try {
    const { startDate, endDate, bucket = 'day' } = req.query;
    const s = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const e = endDate || new Date();

    const data = await aggregateData('visitor_logs', s, e, bucket);
    res.json({ bucket, startDate: s, endDate: e, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal error' });
  }
});

module.exports = router;
