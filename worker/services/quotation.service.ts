import { DrizzleD1Database } from "drizzle-orm/d1";
import * as schema from "../infrastructure/db/schema";
import { QuotationRepository } from "../infrastructure/repositories/quotation.repository";

type QuotationRow = typeof schema.quotations.$inferSelect;
type QuotationInsert = typeof schema.quotations.$inferInsert;
type QuotationItemRow = typeof schema.quotation_items.$inferSelect;

export type Pagination = { current?: number; pageSize?: number };

export class QuotationService {
    private readonly repository: QuotationRepository;

    constructor(db: DrizzleD1Database<typeof schema>) {
        this.repository = new QuotationRepository(db);
    }

    async list(pagination?: Pagination): Promise<{ data: QuotationRow[]; total: number }> {
        const { data, total } = await this.repository.getList({
            pagination: { current: pagination?.current, pageSize: pagination?.pageSize },
        });
        return { data, total };
    }

    async getById(id: string): Promise<QuotationRow | undefined> {
        const { data } = await this.repository.getOne({ id });
        return data;
    }

    async create(variables: QuotationInsert): Promise<QuotationRow> {
        const { data } = await this.repository.create({ variables });
        return data;
    }

    async update(id: string, variables: Partial<QuotationInsert>): Promise<QuotationRow> {
        const { data } = await this.repository.update({ id, variables });
        return data;
    }

    async delete(id: string): Promise<QuotationRow> {
        const { data } = await this.repository.deleteOne({ id });
        return data;
    }

    async addItem(quotationId: string, item: Omit<QuotationItemRow, "id"> & { id: string }): Promise<QuotationItemRow> {
        const row = await this.repository.addItem(item);
        await this.recalculateTotals(quotationId);
        return row;
    }

    async updateItem(quotationId: string, itemId: string, patch: Partial<QuotationItemRow>): Promise<QuotationItemRow> {
        const row = await this.repository.updateItem(itemId, patch);
        await this.recalculateTotals(quotationId);
        return row;
    }

    async removeItem(quotationId: string, itemId: string): Promise<QuotationItemRow> {
        const row = await this.repository.deleteItem(itemId);
        await this.recalculateTotals(quotationId);
        return row;
    }

    async changeStatus(id: string, status: QuotationRow["status"], timestamps?: Partial<Pick<QuotationRow, "sent_at" | "approved_at" | "signed_at">>): Promise<QuotationRow> {
        const { data } = await this.repository.update({
            id,
            variables: { status, ...(timestamps ?? {}) },
        });
        return data;
    }

    private async recalculateTotals(quotationId: string) {
        const items = await this.repository.getItems(quotationId);
        const subtotal = items.reduce((sum, it) => sum + (it.amount ?? 0), 0);
        const tax = 0;
        const discount = 0;
        const total = subtotal + tax - discount;
        await this.repository.update({
            id: quotationId,
            variables: {
                subtotal,
                tax_amount: tax,
                discount_amount: discount,
                total_amount: total,
            },
        });
    }
}