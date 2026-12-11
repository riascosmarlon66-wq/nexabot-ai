import { runAgentCore } from "../services/agent-core.service.js";
import { resolveWebEntryContext } from "../services/web-entry.service.js";
import { logFlowError } from "../lib/flow-diagnostics.js";

const MAX_MESSAGE_LENGTH = 2000;
const MAX_CONTEXT_LENGTH = 12000;

export async function getWebEntry(req, res, next) {
  try {
    const context = await resolveWebEntryContext(req.params.token);
    if (!context) {
      return res.status(404).json({ error: "Punto de entrada no disponible" });
    }

    return res.json({
      company: {
        name: context.company.name,
        sector: context.company.sector
      },
      agent: {
        name: "VEKTOR AI"
      }
    });
  } catch (error) {
    logFlowError("[WEB_ENTRY]", "resolve", error);
    return next(error);
  }
}

export async function postWebEntryChat(req, res, next) {
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const entryToken =
    typeof body.entryToken === "string" ? body.entryToken.trim() : "";
  const message =
    typeof body.message === "string" ? body.message.trim() : "";
  const history =
    typeof body.context === "string" ? body.context.trim() : "";

  if (!entryToken) {
    return res.status(400).json({ error: "entryToken es obligatorio" });
  }
  if (!message) {
    return res.status(400).json({ error: "message es obligatorio" });
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({
      error: `message no puede superar ${MAX_MESSAGE_LENGTH} caracteres`
    });
  }
  if (history.length > MAX_CONTEXT_LENGTH) {
    return res.status(400).json({ error: "context es demasiado largo" });
  }

  try {
    const resolved = await resolveWebEntryContext(entryToken);
    if (!resolved) {
      return res.status(404).json({ error: "Punto de entrada no disponible" });
    }

    const response = await runAgentCore({
      companyId: resolved.company.id,
      agentId: resolved.agent.id,
      message,
      context: history || undefined,
      company: resolved.company,
      agent: resolved.agent
    });

    return res.json({
      company: resolved.company.name,
      agent: "VEKTOR AI",
      response
    });
  } catch (error) {
    logFlowError("[WEB_ENTRY]", "chat", error);
    return next(error);
  }
}
