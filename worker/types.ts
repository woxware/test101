import { DateTime, Str } from "chanfana";
import type { Context } from "hono";
import { z } from "zod";
import { DrizzleD1Database } from "drizzle-orm/d1";
import * as schema from "./infrastructure/db/schema";
import type { UserContext } from "./endpoints/middlware/auth";

export type AppContext = Context<{ 
  Bindings: any, 
  Variables: { 
    db: DrizzleD1Database<typeof schema>;
    user?: UserContext;
    accessToken?: string;
  } 
}>;

export const Task = z.object({
	name: Str({ example: "lorem" }),
	slug: Str(),
	description: Str({ required: false }),
	completed: z.boolean().default(false),
	due_date: DateTime(),
});
