// Public entry point for the automation engine.
export { executeWorkflow } from "./executor";
export { runWorkflowViaEngine, getWorkflowN8nId } from "./engine";
export type { WorkflowRow } from "./engine";
export {
  renderTemplate,
  resolvePath,
  evaluateCondition,
} from "./types";
export type {
  AutomationTrigger,
  AutomationCondition,
  AutomationAction,
  WorkflowStepConfig,
  ExecutionContext,
  ExecutionResult,
} from "./types";
