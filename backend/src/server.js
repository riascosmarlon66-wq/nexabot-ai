import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import chatRouter from "./routes/chat.js";
import customersRouter from "./routes/customers.js";
import demoRouter from "./routes/demo.js";
import reservationsRouter from "./routes/reservations.js";
import webEntryRouter from "./routes/web-entry.js";
import whatsappRouter from "./channels/whatsapp/whatsapp.routes.js";
import whatsappSimulationRouter from "./channels/whatsapp/whatsapp-simulation.routes.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import { createHealthController } from "./controllers/health.controller.js";

export const app = express();

function isPrivateLanHostname(hostname) {
  if (hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1") {
    return true;
  }

  if (/^10\.(?:\d{1,3}\.){2}\d{1,3}$/.test(hostname)) return true;
  if (/^192\.168\.(?:\d{1,3}\.)\d{1,3}$/.test(hostname)) return true;

  const match172 = /^172\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(hostname);
  if (match172) {
    const secondOctet = Number(match172[1]);
    return secondOctet >= 16 && secondOctet <= 31;
  }

  return false;
}

export function isAllowedCorsOrigin(origin) {
  if (!origin) return true;
  if (env.frontendUrls.includes(origin)) return true;

  if (env.nodeEnv !== "development") return false;

  try {
    const url = new URL(origin);
    return (
      (url.protocol === "http:" || url.protocol === "https:") &&
      isPrivateLanHostname(url.hostname)
    );
  } catch {
    return false;
  }
}

app.use(cors({
  origin(origin, callback) {
    if (isAllowedCorsOrigin(origin)) return callback(null, true);

    console.warn("[CORS] origen rechazado", {
      origin,
      allowed: env.frontendUrls,
      environment: env.nodeEnv
    });
    return callback(new Error("Origen no permitido por CORS"));
  }
}));
app.use(express.json({ limit: "20kb" }));

app.get("/", (_req, res) => {
  res.json({ status: "online", service: "Chatbots para Empresas - Agent Core" });
});

app.get("/health", createHealthController());

app.use("/api/chat", chatRouter);
app.use("/api/customers", customersRouter);
app.use("/api/demo", demoRouter);
app.use("/api/reservations", reservationsRouter);
app.use("/api/entry", webEntryRouter);
app.use("/api/dev/whatsapp", whatsappSimulationRouter);
app.use("/api/webhooks/whatsapp", whatsappRouter);
app.use(errorMiddleware);

if (process.env.NODE_ENV !== "test") {
  app.listen(env.port, "0.0.0.0", () => {
    console.log(`Agent Core funcionando en http://localhost:${env.port}`);
    if (env.nodeEnv === "development") {
      console.log(`Agent Core disponible en red local por el puerto ${env.port}`);
    }
  });
}
