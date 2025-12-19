import express from "express";
const router = express.Router();

router.get("/envcheck", (req, res) => {
  res.json({
    hasMongoUri: !!process.env.MONGODB_URI,
    mongoKeys: Object.keys(process.env).filter(k => k.toUpperCase().includes("MONGO")),
    vercelEnv: process.env.VERCEL_ENV || null,
  });
});

export default router;