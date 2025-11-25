import { DrizzleD1Database } from "drizzle-orm/d1";
import * as schema from "../db/schema";
import { AbstractRepository, type BaseKey, type CrudFilters, type CrudSorting, type MetaDataQuery } from "wx-backend-core";
import {  eq } from "drizzle-orm";

type QuotationRow = typeof schema.quotations.$inferSelect;
type QuotationInsert = typeof schema.quotations.$inferInsert;

export class QuotationRepository extends AbstractRepository<QuotationRow, QuotationInsert> {
    private readonly db: DrizzleD1Database<typeof schema>;
    resource = "quotations" as const;

    constructor(db: DrizzleD1Database<typeof schema>) {
        super();
        this.db = db;
    }

    async getList(params: {
        pagination?: { current?: number; pageSize?: number };
        sorters?: CrudSorting;
        filters?: CrudFilters;
        meta?: MetaDataQuery;
    }): Promise<{ data: QuotationRow[]; total: number }> {
        const current = params.pagination?.current ?? 1;
        const pageSize = params.pagination?.pageSize ?? 10;
        const offset = (current - 1) * pageSize;

        // Basic list with pagination (filters/sorters can be added later)
        const data = await this.db.select().from(schema.quotations).limit(pageSize).offset(offset);
        // Approx total by counting ids (simple and efficient enough for D1)
        const total = (await this.db.select({ id: schema.quotations.id }).from(schema.quotations)).length;

        return { data, total };
    }

    async getOne(params: { id: BaseKey; meta?: MetaDataQuery; }): Promise<{ data: QuotationRow }> {
        const rows = await this.db.select().from(schema.quotations).where(eq(schema.quotations.id, String(params.id)));
        return { data: rows[0]! };
    }

    async create(params: { variables: QuotationInsert; meta?: MetaDataQuery; }): Promise<{ data: QuotationRow }> {
        const [row] = await this.db.insert(schema.quotations).values(params.variables).returning();
        return { data: row };
    }

    async update(params: { id: BaseKey; variables: Partial<QuotationInsert>; meta?: MetaDataQuery; }): Promise<{ data: QuotationRow }> {
        const [row] = await this.db
            .update(schema.quotations)
            .set(params.variables)
            .where(eq(schema.quotations.id, String(params.id)))
            .returning();
        return { data: row };
    }

    async deleteOne(params: { id: BaseKey; meta?: MetaDataQuery; }): Promise<{ data: QuotationRow }> {
        const [row] = await this.db
            .delete(schema.quotations)
            .where(eq(schema.quotations.id, String(params.id)))
            .returning();
        return { data: row };
    }

    async getItems(quotationId: string) {
        return this.db.select().from(schema.quotation_items).where(eq(schema.quotation_items.quotation_id, quotationId));
    }

    async addItem( item: typeof schema.quotation_items.$inferInsert) {
        const [row] = await this.db.insert(schema.quotation_items).values(item).returning();
        return row;
    }

    async updateItem(itemId: string, patch: Partial<typeof schema.quotation_items.$inferInsert>) {
        const [row] = await this.db.update(schema.quotation_items).set(patch).where(eq(schema.quotation_items.id, itemId)).returning();
        return row;
    }

    async deleteItem(itemId: string) {
        const [row] = await this.db.delete(schema.quotation_items).where(eq(schema.quotation_items.id, itemId)).returning();
        return row;
    }
}