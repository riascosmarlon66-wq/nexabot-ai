import { getActiveBusinessEntryPointByToken } from "../repositories/business-entry-point.repository.js";
import { getCompanyById } from "../repositories/company.repository.js";
import { getAgentById } from "../repositories/agent.repository.js";

export async function resolveWebEntryContext(entryToken, dependencies = {}) {
  const loadEntryPoint =
    dependencies.getActiveBusinessEntryPointByToken ??
    getActiveBusinessEntryPointByToken;
  const loadCompany = dependencies.getCompanyById ?? getCompanyById;
  const loadAgent = dependencies.getAgentById ?? getAgentById;

  if (typeof entryToken !== "string" || !entryToken.trim()) return null;

  const entryPoint = await loadEntryPoint(entryToken.trim());
  if (!entryPoint) return null;

  const [company, agent] = await Promise.all([
    loadCompany(entryPoint.company_id),
    loadAgent(entryPoint.agent_id)
  ]);

  if (!company) return null;
  if (
    !agent ||
    agent.id !== entryPoint.agent_id ||
    agent.company_id !== company.id ||
    agent.active !== true
  ) {
    return null;
  }

  return {
    entryPointId: entryPoint.id,
    company,
    agent
  };
}
