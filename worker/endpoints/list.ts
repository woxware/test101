import { Bool, Int, OpenAPIRoute, Str } from "chanfana";
import { z } from "chanfana/node_modules/zod";
import { type AppContext } from "../types";
import { QuotationService } from "../services/quotation.service";
import { QuotationResponseSchema } from "./schema/schema";

const ListQuerySchema = z
  .object({
    current: Str().optional(),
    pageSize: Str().optional(),
  })
  .openapi("QuotationListQuery", {
    example: { current: "1", pageSize: "10" },
  });

const QuotationListResponseSchema = z
  .object({
    success: Bool().default(true),
    data: z.array(QuotationResponseSchema),
    total: Int(),
  })
  .openapi("QuotationListResponse", {
    example: {
      success: true,
      total: 1,
      data: [
        {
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
      ],
    },
  });

export class QuotationList extends OpenAPIRoute {
    schema = {
        tags: ["Quotations"],
        summary: "List quotations",
        request: {
            query: ListQuerySchema,
        },
        responses: {
            "200": {
                description: "Quotations list",
                content: {
                    "application/json": {
                        schema: QuotationListResponseSchema,
                    },
                },
            },
        },
    };

    async handle(c: AppContext) {
        const svc = new QuotationService(c.get('db'));
        const current = Number(c.req.query('current') ?? '1');
        const pageSize = Number(c.req.query('pageSize') ?? '10');
        const { data, total } = await svc.list({ current, pageSize });
        return c.json({ success: true, data, total });
    }
}


