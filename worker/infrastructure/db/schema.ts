import { sqliteTable, integer, text, } from "drizzle-orm/sqlite-core";

/**
 * QUOTATIONS
 */
export const quotations = sqliteTable("quotations", {
  id: text("id").primaryKey(),
  ref_no: text("ref_no").notNull().unique(),
  date: text("date").notNull(), // store ISO string
  client_id: text("client_id").notNull(),
  subject: text("subject"),
  status: text("status").notNull(), // draft|sent|approved|signed|rejected
  currency: text("currency").notNull(),
  subtotal: integer("subtotal").notNull(), // minor currency units (e.g. fils)
  tax_amount: integer("tax_amount").notNull(),
  discount_amount: integer("discount_amount").notNull(),
  total_amount: integer("total_amount").notNull(),
  template_id: text("template_id"),
  // store as JSON string of string[]
  terms: text("terms").$type<string[] | null>(),
  created_by: text("created_by").notNull(),
  created_at: text("created_at").notNull(), // store ISO string
  updated_at: text("updated_at").notNull(),
  approved_by: text("approved_by"),
  approved_at: text("approved_at"),
  sent_at: text("sent_at"),
  signed_at: text("signed_at"),
  meta: text("meta")
});

/**
 * QUOTATION ITEMS
 */
export const quotation_items = sqliteTable("quotation_items", {
  id: text("id").primaryKey(),
  quotation_id: text("quotation_id")
    .notNull()
    .references(() => quotations.id),
  line_no: integer("line_no").notNull(),
  description: text("description").notNull(),
  unit: text("unit"),
  quantity: integer("quantity").notNull(),
  rate: integer("rate").notNull(), // stored in minor units (e.g. fils)
  amount: integer("amount").notNull(),
  meta: text("meta")
});

/**
 * QUOTATION VERSIONS
 */
export const quotation_versions = sqliteTable("quotation_versions", {
  id: text("id").primaryKey(),
  quotation_id: text("quotation_id")
    .notNull()
    .references(() => quotations.id),
  version_number: integer("version_number").notNull(),
  snapshot: text("snapshot").notNull(),
  created_at: text("created_at").notNull()
});

/**
 * QUOTATION TEMPLATES
 */
export const templates = sqliteTable("quotation_templates", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  html: text("html").notNull(),
  variables: text("variables").notNull(),
  created_at: text("created_at").notNull(),
  updated_at: text("updated_at").notNull()
});

/**
 * CURRENCY RATES
 */
export const currency_rates = sqliteTable("currency_rates", {
  id: text("id").primaryKey(),
  base: text("base").notNull(),
  target: text("target").notNull(),
  rate: integer("rate").notNull(), // scaled integer, e.g., AED→INR * 1e6
  updated_at: text("updated_at").notNull()
});

/**
 * QUOTATION EVENTS (for audit + replay)
 */
export const quotation_events = sqliteTable("quotation_events", {
  id: text("id").primaryKey(),
  quotation_id: text("quotation_id")
    .notNull()
    .references(() => quotations.id),
  type: text("type").notNull(), // e.g. quotation.created, quotation.approved
  payload: text("payload").notNull(),
  meta: text("meta"),
  created_at: text("created_at").notNull()
});
