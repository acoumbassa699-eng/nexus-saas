// Public barrel for the n8n automation engine module.
export {
  pingN8n,
  createWorkflow,
  updateWorkflow,
  getWorkflow,
  activateWorkflow,
  deactivateWorkflow,
  deleteWorkflow,
  runWorkflow,
  getExecution,
  listExecutions,
} from "./client";
export type { N8nWorkflow, N8nNode, N8nExecution } from "./client";
export { translateToN8n } from "./translator";
