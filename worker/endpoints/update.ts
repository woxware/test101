import { Bool, OpenAPIRoute, Str } from "chanfana";
import { z } from "chanfana/node_modules/zod";
import { type AppContext } from "../types";
import { QuotationService } from "../services/quotation.service";
import { QuotationResponseSchema } from "./schema/schema";

const QuotationUpdateParamsSchema = z
  .object({ id: Str() })
  .openapi("QuotationUpdateParams", { example: { id: "qtn_01HZX..." } });

const QuotationUpdateBodySchema = z
  .object({
    subject: Str().optional(),
    status: Str().optional(),
    terms: z.array(Str()).optional(),
    meta: z.any().optional(),
  })
  .openapi("QuotationUpdateBody", {
    example: { status: "sent", terms: ["Updated term"] },
  });

const QuotationUpdateResponseSchema = z
  .object({
    success: Bool().default(true),
    data: QuotationResponseSchema,
  })
  .openapi("QuotationUpdateResponse", {
    example: {
      success: true,
      data: {
        id: "qtn_01HZX...",
        referenceNo: "KAT-600-2025",
        date: "2025-09-15",
        customerName: "M/s. SIERRA TURNKEY CONTRACTING L.L.C",
        customerContactPerson: "Ms. Sally Mansoori",
        customerEmail: "sally@sierra.example",
        status: "sent",
        projectLocation: "Dubai, UAE",
        contractTerm: "1 year",
      },
    },
  });

export class QuotationUpdate extends OpenAPIRoute {
    schema = {
        tags: ["Quotations"],
        summary: "Update a quotation",
        request: {
            params: QuotationUpdateParamsSchema,
            body: {
                content: {
                    "application/json": {
                        schema: QuotationUpdateBodySchema,
                    },
                },
            },
        },
        responses: {
            "200": {
                description: "Quotation updated",
                content: {
                    "application/json": {
                        schema: QuotationUpdateResponseSchema,
                    },
                },
            },
        },
    };

    async handle(c: AppContext) {
        const svc = new QuotationService(c.get('db'));
        const { id } = c.req.param();
        const data = await this.getValidatedData<typeof this.schema>();
        const patch = data.body!;
        const updated = await svc.update(id, {
            subject: patch.subject,
            status: patch.status,
            terms: patch.terms ? (JSON.stringify(patch.terms) as unknown as string[]) : null,
            updated_at: new Date().toISOString(),
        });
        return c.json({ success: true, data: updated });
    }
}

