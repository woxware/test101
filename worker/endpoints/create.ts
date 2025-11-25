import { Bool, OpenAPIRoute } from "chanfana";
import { z } from "chanfana/node_modules/zod";
import { type AppContext } from "../types";
import { CreateQuotationRequestSchema, QuotationResponseSchema } from "./schema/schema";
import { QuotationService } from "../services/quotation.service";

const QuotationCreateResponseSchema = z
  .object({
    success: Bool().default(true),
    data: QuotationResponseSchema,
  })
  .openapi("QuotationCreateResponse", {
    example: {
      success: true,
      data: {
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
    },
  });

export class QuotationCreate extends OpenAPIRoute {
    schema = {
      tags: ["Quotations"],
      summary: "Create a new quotation",
      request: {
        body: {
          content: {
            "application/json": {
              schema: CreateQuotationRequestSchema,
              example: {
                referenceNo: "KAT-600-2025",
                date: "2025-09-15",
                customerName: "M/s. SIERRA TURNKEY CONTRACTING L.L.C",
                customerContactPerson: "Ms. Sally Mansoori",
                customerEmail: "sally@sierra.example",
                projectLocation: "Dubai, United Arab Emirates",
                contractTerm: "Minimum 3 months, extendable",
                status: "draft",
                items: [
                  { lineNo: 1, description: "Helper", unit: "HR", quantity: 1, rate: 1300, amount: 1300 },
                  { lineNo: 2, description: "Mason", unit: "HR", quantity: 1, rate: 1600, amount: 1600 }
                ],
                terms: [
                  { text: "Location: Dubai, United Arab Emirates" },
                  { text: "Contract: Minimum 3 months" }
                ]
              }
            },
          },
        },
      },
      responses: {
        "200": {
          description: "Quotation created successfully",
          content: {
            "application/json": {
              schema: QuotationCreateResponseSchema,
            },
          },
        },
      },
    };
  
    async handle(c: AppContext) {
      const data = await this.getValidatedData<typeof this.schema>();
      const body = data.body!;
      const svc = new QuotationService(c.get('db'));
      // Persist quotation; items/terms can be handled by separate item endpoints
      const created = await svc.create({
        id: crypto.randomUUID(),
        ref_no: body.referenceNo,
        date: new Date(body.date).toISOString(),
        client_id: body.customerName, // map to client id in future
        subject: body.projectLocation,
        status: body.status,
        currency: 'AED',
        subtotal: 0,
        tax_amount: 0,
        discount_amount: 0,
        total_amount: 0,
        template_id: null,
        terms: JSON.stringify((body.terms ?? []).map((t) => t.text)) as unknown as string[],
        created_by: 'api',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        approved_by: null,
        approved_at: null,
        sent_at: null,
        signed_at: null,
        meta: null,
      });
      return c.json({ success: true, data: created });
    }
  }
  