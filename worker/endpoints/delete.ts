import { Bool, OpenAPIRoute, Str } from "chanfana";
import { z } from "chanfana/node_modules/zod";
import { type AppContext } from "../types";
import { QuotationService } from "../services/quotation.service";
import { QuotationResponseSchema } from "./schema/schema";

const DeleteQuotationParamsSchema = z
  .object({ id: Str() })
  .openapi("QuotationDeleteParams", { example: { id: "qtn_01HZX..." } });

const QuotationDeleteResponseSchema = z
  .object({
    success: Bool().default(true),
    data: QuotationResponseSchema,
  })
  .openapi("QuotationDeleteResponse", {
    example: {
      success: true,
      data: {
        id: "qtn_01HZX...",
        referenceNo: "KAT-600-2025",
        date: "2025-09-15",
        customerName: "M/s. SIERRA TURNKEY CONTRACTING L.L.C",
        customerContactPerson: "Ms. Sally Mansoori",
        customerEmail: "sally@sierra.example",
        status: "draft",
        projectLocation: "Dubai, UAE",
        contractTerm: "1 year",
      },
    },
  });

export class QuotationDelete extends OpenAPIRoute {
    schema = {
        tags: ["Quotations"],
        summary: "Delete a quotation",
        request: {
            params: DeleteQuotationParamsSchema,
        },
        responses: {
            "200": {
                description: "Quotation deleted",
                content: {
                    "application/json": {
                        schema: QuotationDeleteResponseSchema,
                    },
                },
            },
        },
    };

    async handle(c: AppContext) {
        const svc = new QuotationService(c.get('db'));
        const { id } = c.req.param();
        const deleted = await svc.delete(id);
        return c.json({ success: true, data: deleted });
    }
}


