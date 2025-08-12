import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const readings = pgTable("readings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  service: text("service").notNull(), // horoscope, pastlife, kundli, compatibility
  birthData: jsonb("birth_data").notNull(),
  partnerData: jsonb("partner_data"), // for compatibility readings
  readingResult: jsonb("reading_result"),
  price: integer("price").notNull(),
  paymentId: text("payment_id"),
  status: text("status").notNull().default("pending"), // pending, completed, failed
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertReadingSchema = createInsertSchema(readings).pick({
  service: true,
  birthData: true,
  partnerData: true,
  price: true,
});

export const birthDataSchema = z.object({
  dob: z.string(),
  tob: z.string(),
  pob: z.string(),
});

export const astroRequestSchema = z.object({
  product: z.enum(["horoscope", "pastlife", "kundli", "compatibility"]),
  dob: z.string(),
  tob: z.string(),
  pob: z.string(),
  partnerDob: z.string().optional(),
  partnerTob: z.string().optional(),
  partnerPob: z.string().optional(),
});

export const paymentOrderSchema = z.object({
  amount: z.number().min(1),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertReading = z.infer<typeof insertReadingSchema>;
export type Reading = typeof readings.$inferSelect;
export type BirthData = z.infer<typeof birthDataSchema>;
export type AstroRequest = z.infer<typeof astroRequestSchema>;
export type PaymentOrder = z.infer<typeof paymentOrderSchema>;
