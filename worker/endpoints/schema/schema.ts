import { Bool, extendZodWithOpenApi, Int, Num, Str } from "chanfana";
import { z } from "chanfana/node_modules/zod";

extendZodWithOpenApi(z);
// -----------------------------
// Line Item Schema
// -----------------------------
export const QuotationItemSchema = z.object({
  id: Str({ description: "Quotation Item ID" }).openapi({ format: 'uuid', example: 'qit_01HZX...' }).optional(),
  description: Str({ description: "Description" }).openapi({ example: "Mason" }),
  quantity: Int({ description: "Quantity" }).openapi({ format: 'int32', example: 1 }),
  ratePerHour: Num({ description: "Rate Per Hour" }).openapi({ format: 'int64', example: 1600, description: 'Minor units (fils)' }),
  accommodationBy: Str({ description: "Accommodation By" }).optional(),
  transportationBy: Str({ description: "Transportation By" }).optional(),
  kitchenBy: Str({ description: "Kitchen By" }).optional(),
}).openapi("QuotationItem");

// -----------------------------
// Terms Schema
// -----------------------------
export const QuotationTermSchema = z.object({
  id: Str({ description: "Quotation Term ID" }).openapi({ format: 'uuid', example: 'qtm_01HZX...' }).optional(),
  clauseNo: Int({ description: "Clause Number" }).openapi({ format: 'int32', example: 1 }),
  title: Str({ description: "Title" }).openapi({ example: 'Location' }),
  description: Str({ description: "Description" }).openapi({ example: 'Dubai, United Arab Emirates' }),
  highlighted: Bool({ description: "Highlighted" }).default(false),
}).openapi("QuotationTerm");

const QuotationTermInputSchema = z
  .object({ text: Str({ description: "Term text" }).openapi({ example: "Location: Dubai, United Arab Emirates" }) })
  .openapi("QuotationTermInput");

const QuotationLineItemInputSchema = z
  .object({
    lineNo: Int({ description: "Line number" }).openapi({ format: 'int32', example: 1 }),
    description: Str({ description: "Description" }).openapi({ example: "Helper" }),
    unit: Str({ description: "Unit" }).openapi({ example: "HR" }),
    quantity: Int({ description: "Quantity" }).openapi({ format: 'int32', example: 1 }),
    rate: Int({ description: "Rate (minor units)" }).openapi({ format: 'int64', example: 1300 }),
    amount: Int({ description: "Amount (minor units)" }).openapi({ format: 'int64', example: 1300 }),
  })
  .openapi("QuotationLineItemInput");

// -----------------------------
// Main Quotation Schema
// -----------------------------
export const QuotationSchema = z.object({
  id: Str({ description: "Quotation ID" }).openapi({ format: 'uuid', example: 'qtn_01HZX...' }),
  referenceNo: Str({ description: "Reference Number" }).openapi({ example: 'KAT-600-2025' }),
  date: Str({ description: "Quotation Date" }).openapi({ format: 'date', example: '2025-09-15' }),
  customerName: Str({ description: "Customer Name" }).openapi({ example: 'M/s. SIERRA TURNKEY CONTRACTING L.L.C' }),
  customerContactPerson: Str({ description: "Customer Contact Person" }).openapi({ example: 'Ms. Sally Mansoori' }),
  customerEmail: Str({ description: "Customer Email" }).openapi({ format: 'email', example: 'sally@sierra.example' }),
  customerAddress: Str({ description: "Customer Address" }).openapi({ example: 'Sharjah, UAE' }).optional(),
  projectLocation: Str({ description: "Project Location" }).openapi({ example: 'Dubai, United Arab Emirates' }),
  contractTerm: Str({ description: "Contract Term" }).openapi({ example: 'Minimum 3 months, extendable' }),
  notes: Str({ description: "Notes" }).openapi({ example: 'Rates are VAT exclusive' }).optional(),
  status: Str({ description: "Status" })
    .openapi({ enum: ['draft','sent','accepted','rejected'], example: 'draft' })
    .refine((value) => ["draft", "sent", "accepted", "rejected"].includes(value), {
      message: "Status must be one of: draft, sent, accepted, rejected",
    })
    .default("draft"),
});

export const CreateQuotationRequestSchema = QuotationSchema.omit({
  id: true,
}).extend({
  terms: z.array(QuotationTermInputSchema).optional(),
  items: z.array(QuotationLineItemInputSchema).optional(),
}).openapi("CreateQuotationRequest", {
  example: {
    referenceNo: "KAT-600-2025",
    date: "2025-09-15",
    customerName: "M/s. SIERRA TURNKEY CONTRACTING L.L.C",
    customerContactPerson: "Ms. Sally Mansoori",
    customerEmail: "sally@sierra.example",
    customerAddress: "Sharjah, UAE",
    projectLocation: "Dubai, United Arab Emirates",
    contractTerm: "Minimum 3 months, extendable",
    notes: "Rates are VAT exclusive",
    status: "draft",
    items: [
      { lineNo: 1, description: 'Helper', unit: 'HR', quantity: 1, rate: 1300, amount: 1300 },
      { lineNo: 2, description: 'Mason', unit: 'HR', quantity: 1, rate: 1600, amount: 1600 },
    ],
    terms: [
      { text: 'Location: Dubai, United Arab Emirates' },
      { text: 'Contract: Minimum 3 months' },
    ],
  },
});

export const UpdateQuotationRequestSchema = QuotationSchema.omit({
  id: true,
}).openapi("UpdateQuotationRequest", {
  example: { status: 'sent', notes: 'Client confirmed on phone', date: "2025-09-15", referenceNo: "KAT-600-2025", customerName: "M/s. SIERRA TURNKEY CONTRACTING L.L.C", customerContactPerson: "Ms. Sally Mansoori", customerEmail: "sally@sierra.example", customerAddress: "Sharjah, UAE", projectLocation: "Dubai, United Arab Emirates", contractTerm: "Minimum 3 months, extendable" },
});

export const QuotationResponseSchema = QuotationSchema.openapi("QuotationResponse", {
  example: {
    id: "qtn_01HZX...",
    referenceNo: "KAT-600-2025",
    date: "2025-09-15",
    customerName: "M/s. SIERRA TURNKEY CONTRACTING L.L.C",
    customerContactPerson: "Ms. Sally Mansoori",
    customerEmail: "sally@sierra.example",
    customerAddress: "Sharjah, UAE",
    projectLocation: "Dubai, United Arab Emirates",
    contractTerm: "Minimum 3 months, extendable",
    notes: "Rates are VAT exclusive",
    status: "draft",
  },
});
export type QuotationResponse = z.infer<typeof QuotationResponseSchema>;
export type CreateQuotationRequest = z.infer<typeof CreateQuotationRequestSchema>;
export type UpdateQuotationRequest = z.infer<typeof UpdateQuotationRequestSchema>;
export type Quotation = z.infer<typeof QuotationSchema>;