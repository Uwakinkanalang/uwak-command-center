import { pgTable, uuid, text, numeric, boolean, timestamp, jsonb, date, integer, index, primaryKey } from "drizzle-orm/pg-core";

const ts = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const upd = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();

// Single-owner app: no users table. One row per breakpoint (lg/md/sm).
export const dashboardLayouts = pgTable("dashboard_layouts", {
  breakpoint: text("breakpoint").primaryKey(),
  items: jsonb("items").notNull(),
  updatedAt: upd(),
});

export const widgetConfigs = pgTable("widget_configs", {
  id: text("id").primaryKey(),
  type: text("type").notNull(),
  title: text("title").notNull(),
  accent: text("accent"),
  icon: text("icon"),
  hidden: boolean("hidden").notNull().default(false),
  settings: jsonb("settings").notNull().default({}),
  updatedAt: upd(),
});

export const preferences = pgTable("preferences", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: upd(),
});

export const wallets = pgTable("wallets", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  currency: text("currency").notNull().default("PHP"),
  openingBalance: numeric("opening_balance", { precision: 14, scale: 2 }).notNull().default("0"),
  archived: boolean("archived").notNull().default(false),
  createdAt: ts(),
});

export const transactions = pgTable("transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  walletId: uuid("wallet_id").notNull().references(() => wallets.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(), // income | expense | transfer
  amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
  category: text("category"),
  note: text("note"),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: ts(),
}, (t) => [index("tx_wallet_idx").on(t.walletId, t.occurredAt)]);

export const notes = pgTable("notes", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull().default(""),
  body: text("body").notNull().default(""),
  category: text("category"),
  color: text("color"),
  pinned: boolean("pinned").notNull().default(false),
  archived: boolean("archived").notNull().default(false),
  createdAt: ts(), updatedAt: upd(),
});

export const reminders = pgTable("reminders", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description"),
  dueAt: timestamp("due_at", { withTimezone: true }).notNull(),
  priority: text("priority").notNull().default("normal"),
  category: text("category"),
  recurrence: jsonb("recurrence"),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  createdAt: ts(), updatedAt: upd(),
}, (t) => [index("rem_due_idx").on(t.dueAt)]);

export const contacts = pgTable("contacts", {
  id: uuid("id").primaryKey().defaultRandom(),
  fullName: text("full_name").notNull(),
  nickname: text("nickname"),
  phone: text("phone"),
  email: text("email"),
  birthday: date("birthday"),
  company: text("company"),
  photoUrl: text("photo_url"),
  details: jsonb("details").notNull().default({}),
  favorite: boolean("favorite").notNull().default(false),
  createdAt: ts(), updatedAt: upd(),
}, (t) => [index("contact_name_idx").on(t.fullName)]);

export const integrationConnections = pgTable("integration_connections", {
  provider: text("provider").primaryKey(), // railway | neon | github | discord
  status: text("status").notNull().default("disconnected"),
  encryptedCredentials: text("encrypted_credentials"),
  lastCheckedAt: timestamp("last_checked_at", { withTimezone: true }),
  updatedAt: upd(),
});
