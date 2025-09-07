const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

module.exports = async (req, res, next) => {
  try {
    const ip =
      req.headers['x-forwarded-for'] ||
      req.connection.remoteAddress ||
      null;
    const path = req.path;
    const ua = req.get('User-Agent') || '';
    const ref = req.get('Referrer') || req.get('Referer') || '';

    await prisma.visitor_logs.create({
      data: {
        ip,
        path,
        user_agent: ua,
        referrer: ref,
      },
    });
  } catch (err) {
    console.error('Visitor log error:', err.message);
  }
  next();
};
