import type { ComponentType } from "react";
import { template as welcome } from "./welcome";
import { template as ownerNewCustomer } from "./owner-new-customer";
import { template as platformMessage } from "./platform-message";

export interface TemplateEntry {
  component: ComponentType<object>;
  subject: string | ((data: object) => string);
  displayName?: string;
  previewData?: Record<string, unknown>;
  /** Fixed recipient — overrides caller-provided recipientEmail when set. */
  to?: string;
}

/**
 * Template registry — maps template names to their React Email components.
 * Import and register new templates here after creating them in this directory.
 *
 * Example:
 *   import { template as welcomeTemplate } from './welcome'
 *   // then add to TEMPLATES: 'welcome': welcomeTemplate
 */
export const TEMPLATES: Record<string, TemplateEntry> = {
  welcome,
  "owner-new-customer": ownerNewCustomer,
  "platform-message": platformMessage,
};
