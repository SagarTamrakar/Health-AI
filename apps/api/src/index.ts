import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env, isProd } from "./lib/env.js";
import { csrfGuard } from "./lib/auth.js";
import { outbox } from "./lib/notify.js";
import { authRouter } from "./routes/auth.js";
import { profileRouter } from "./routes/profile.js";
import { plansRouter } from "./routes/plans.js";
import { progressRouter } from "./routes/progress.js";
import { getDoc, listDocs } from "./docs.js";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(helmet());
app.use(cors({ origin: env.WEB_ORIGIN, credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());
app.use("/api", csrfGuard);

app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "fitfreakai-api" }));
app.get("/api/docs", (_req, res) => res.json(listDocs()));
app.get("/api/docs/:slug", async (req, res, next) => {
  try {
    const doc = await getDoc(req.params.slug);
    if (!doc) return res.status(404).json({ error: "Not found" });
    res.json(doc);
  } catch (err) { next(err); }
});

app.use("/api/auth", authRouter);
app.use("/api/profile", profileRouter);
app.use("/api/plans", plansRouter);
app.use("/api/progress", progressRouter);

// Dev only: view the "sent" emails/SMS (OTP codes, reset links) because no provider is configured locally.
if (!isProd) app.get("/api/dev/outbox", (_req, res) => res.json(outbox.slice(-10).reverse()));

app.use((_req, res) => res.status(404).json({ error: "Not found" }));
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err instanceof Error ? err.message : err); // never log request bodies
  res.status(500).json({ error: "Something went wrong" });
});

app.listen(env.API_PORT, () => console.log(`API listening on http://localhost:${env.API_PORT}`));
