// Public entry point for the automation engine.
export { executeWorkflow } from "./executor";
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
