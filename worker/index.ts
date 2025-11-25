
import * as schema from "./infrastructure/db/schema";
import { createApp, createDbMiddleware } from "wx-backend-core";
import { QuotationCreate, QuotationGetOne, QuotationUpdate, QuotationDelete } from "./endpoints";

const { app, openapi } = createApp();


// app.use("/api/v1/*", createDbMiddleware("MANPOWER_SALES_QUOTATION_DB", schema));



openapi.get("/api/v1/:id", QuotationGetOne);

openapi.post("/api/v1", QuotationCreate);

openapi.put("/api/v1/:id", QuotationUpdate);

openapi.delete("/api/v1/:id", QuotationDelete);

// Export the Hono app
export default app;
