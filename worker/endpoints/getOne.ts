import { Bool, OpenAPIRoute, Str } from "chanfana";
import { z } from "chanfana/node_modules/zod";
import { type AppContext } from "../types";
import { QuotationService } from "../services/quotation.service";
import { QuotationResponseSchema } from "./schema/schema";

const GetQuotationParamsSchema = z
  .object({ id: Str() })
  .openapi("QuotationGetOneParams", { example: { id: "qtn_01HZX..." } });

const NotFoundResponseSchema = z
  .object({
    success: Bool().default(false),
    message: Str(),
  })
  .openapi("QuotationNotFoundResponse", {
    example: { success: false, message: "Not found" },
  });

const QuotationGetOneResponseSchema = z
  .object({
    success: Bool().default(true),
    data: QuotationResponseSchema,
  })
  .openapi("QuotationGetOneResponse", {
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

export class QuotationGetOne extends OpenAPIRoute {
    schema = {
        tags: ["Quotations"],
        summary: "Get a quotation",
        request: { params: GetQuotationParamsSchema },
        responses: {
            "200": {
                description: "Quotation",
                content: {
                    "application/json": {
                        schema: QuotationGetOneResponseSchema,
                    },
                },
            },
            "404": {
                description: "Quotation not found",
                content: {
                    "application/json": {
                        schema: NotFoundResponseSchema,
                    },
                },
            },
        },
    };

    async handle(c: AppContext) {
        const svc = new QuotationService(c.get('db'));
        const { id } = c.req.param();
        const row = await svc.getById(id);
        if (!row) return c.json({ success: false, message: 'Not found' }, 404);
        return c.json({ success: true, data: row });
    }
}


