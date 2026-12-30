import { sql } from "drizzle-orm";
import { users as analyticsUsers } from "./auth-schema";
import { pgTable, text, timestamp, pgEnum, uuid, index, bigint, integer, date, primaryKey, jsonb } from "drizzle-orm/pg-core";

// Export auth schema
export * from "./auth-schema";

export const userSystemEnum = pgEnum("user_system_enum", ["system", "user"]);

export const folders = pgTable("folders", {
  id: uuid("id").primaryKey(),
  name: text("name").notNull(),
  userId: text("user_id").notNull().references(() => analyticsUsers.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  userIdIdx: index("folders_user_id_idx").on(table.userId),
  createdAtIdx: index("folders_created_at_idx").on(table.createdAt),
}));

export type DrizzleFolder = typeof folders.$inferSelect;

export const chats = pgTable("chats", {
  id: uuid("id").primaryKey(),
  fileName: text("pdf_name").notNull(),
  fileUrl: text("pdf_url").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  userId: text("user_id").notNull().references(() => analyticsUsers.id, { onDelete: "cascade" }),
  fileKey: text("file_key").notNull(),
  fileSizeBytes: bigint("file_size_bytes", { mode: "number" }),
  pdfStatus: text("pdf_status").notNull().default("SUCCESS"), // 'PROCESSING' | 'SUCCESS' | 'FAILED'
  isShared: text("is_shared").notNull().default("false"), // Using text for boolean-like compatibility if needed, or boolean if preferred.
  shareToken: text("share_token").unique(),
  sharePermission: text("share_permission").notNull().default("view"), // 'view' | 'edit'
  allowPublicView: text("allow_public_view").notNull().default("false"),
  folderId: uuid("folder_id").references(() => folders.id, { onDelete: "set null" }),
  isPinned: text("is_pinned").notNull().default("false"),
  fileDeleted: text("file_deleted").notNull().default("false"),
}, (table) => ({
  userIdIdx: index("chats_user_id_idx").on(table.userId),
  createdAtIdx: index("chats_created_at_idx").on(table.createdAt),
  folderIdIdx: index("chats_folder_id_idx").on(table.folderId),
}));

export type DrizzleChat = typeof chats.$inferSelect;
export type ChatListItem = Pick<DrizzleChat, "id" | "fileName" | "isPinned" | "folderId">;

export const messages = pgTable("messages", {
  id: uuid("id").primaryKey(),
  chatsId: uuid("chat_id")
    .references(() => chats.id)
    .notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  role: userSystemEnum("role").notNull(),
  senderId: text("sender_id"),
  senderName: text("sender_name"),
}, (table) => ({
  chatIdIdx: index("messages_chat_id_idx").on(table.chatsId),
  createdAtIdx: index("messages_created_at_idx").on(table.createdAt),
}));

export const chatContextSummaries = pgTable("chat_context_summaries", {
  chatId: uuid("chat_id").primaryKey().references(() => chats.id, { onDelete: "cascade" }),
  summary: text("summary").notNull(),
  summarizedThrough: timestamp("summarized_through").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const notes = pgTable("notes", {
  id: uuid("id").primaryKey(),
  chatId: uuid("chat_id")
    .references(() => chats.id)
    .notNull(),
  userId: text("user_id").notNull().references(() => analyticsUsers.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  source: text("source").notNull().default("manual"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  chatIdIdx: index("notes_chat_id_idx").on(table.chatId),
  userIdIdx: index("notes_user_id_idx").on(table.userId),
  createdAtIdx: index("notes_created_at_idx").on(table.createdAt),
}));

export type DrizzleNote = typeof notes.$inferSelect;

export const comparisons = pgTable("comparisons", {
  id: uuid("id").primaryKey(),
  userId: text("user_id").notNull().references(() => analyticsUsers.id, { onDelete: "cascade" }),
  chatIdsKey: text("chat_ids_key").notNull(), // sorted comma-separated chat IDs
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  userIdIdx: index("comparisons_user_id_idx").on(table.userId),
  createdAtIdx: index("comparisons_created_at_idx").on(table.createdAt),
}));

export type DrizzleComparison = typeof comparisons.$inferSelect;

export const comparisonMessages = pgTable("comparison_messages", {
  id: uuid("id").primaryKey(),
  comparisonId: uuid("comparison_id")
    .references(() => comparisons.id)
    .notNull(),
  content: text("content").notNull(),
  role: userSystemEnum("role").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  comparisonIdIdx: index("comparison_messages_id_idx").on(table.comparisonId),
  createdAtIdx: index("comparison_messages_created_at_idx").on(table.createdAt),
}));

// One row per webhook delivery we've already applied, keyed on the provider's
// "webhook-id" header, so retried/duplicate deliveries are processed once.
export const processedWebhookEvents = pgTable("processed_webhook_events", {
  id: text("id").primaryKey(),
  eventType: text("event_type"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const userSubscriptions = pgTable("user_subscriptions", {
  id: uuid("id").primaryKey(),
  userId: text("user_id").notNull().unique().references(() => analyticsUsers.id, { onDelete: "cascade" }),
  dodoPaymentId: text("dodo_payment_id"),
  dodoSubscriptionId: text("dodo_subscription_id"),
  dodoCustomerId: text("dodo_customer_id"),
  subscriptionEndDate: timestamp("subscription_end_date"),
  status: text("status").default("active"),
}, (table) => ({
  userIdIdx: index("user_subscriptions_user_id_idx").on(table.userId),
}));

// Analytics contains metadata only; deleting an account removes its usage records.
export const activityVisits = pgTable("activity_visits", {
 id: uuid("id").primaryKey(),
 userId: text("user_id").notNull().references(() => analyticsUsers.id, { onDelete: "cascade" }),
 route: text("route").notNull(),
 activeSeconds: integer("active_seconds").notNull().default(0),
 createdAt: timestamp("created_at").notNull().defaultNow(),
}, t => ({ userIdx: index("activity_visits_user_idx").on(t.userId) }));
export const modelUsage = pgTable("model_usage", {
 id: uuid("id").primaryKey(),
 userId: text("user_id").notNull().references(() => analyticsUsers.id, { onDelete: "cascade" }),
 model: text("model").notNull(), feature: text("feature").notNull(),
 createdAt: timestamp("created_at").notNull().defaultNow(),
}, t => ({ userIdx: index("model_usage_user_idx").on(t.userId) }));

export const dailyActivity = pgTable("daily_activity", {
 userId: text("user_id").notNull().references(() => analyticsUsers.id, { onDelete: "cascade" }),
 day: date("day").notNull().default(sql`(now() AT TIME ZONE 'UTC')::date`),
}, t => ({ pk: primaryKey({ columns: [t.userId,t.day] }) }));
export const providerErrors = pgTable("provider_errors", {
 id: uuid("id").primaryKey(), provider: text("provider").notNull(), model: text("model").notNull(),
 feature: text("feature").notNull(), category: text("category").notNull(), createdAt: timestamp("created_at").notNull().defaultNow(),
}, t => ({ createdIdx: index("provider_errors_created_idx").on(t.createdAt) }));
export const adminAccessLogs = pgTable("admin_access_logs", {
 id: uuid("id").primaryKey(), actorId: text("actor_id"), outcome: text("outcome").notNull(), action: text("action").notNull(),
 createdAt: timestamp("created_at").notNull().defaultNow(),
}, t => ({ createdIdx: index("admin_access_logs_created_idx").on(t.createdAt) }));

export const appSettings = pgTable("app_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
export const providerRequestUsage = pgTable("provider_request_usage", {
  id: uuid("id").primaryKey(),
  provider: text("provider").notNull(),
  model: text("model").notNull(),
  feature: text("feature").notNull(),
  inputTokens: integer("input_tokens").notNull().default(0),
  outputTokens: integer("output_tokens").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, table => ({ createdModelIdx: index("provider_request_usage_created_model_idx").on(table.createdAt, table.model) }));

export const dailyActivityIst = pgTable("daily_activity_ist", {
 userId: text("user_id").notNull().references(() => analyticsUsers.id, { onDelete: "cascade" }),
 day: date("day").notNull().default(sql`(now() AT TIME ZONE 'Asia/Kolkata')::date`),
}, t => ({ pk: primaryKey({ columns: [t.userId,t.day] }) }));

export const userUploads = pgTable("user_uploads", {
 fileKey: text("file_key").primaryKey(), userId: text("user_id").notNull().references(() => analyticsUsers.id, { onDelete: "cascade" }),
 createdAt: timestamp("created_at").notNull().defaultNow(),
});
export const deletionAssets = pgTable("deletion_assets", {
 userId: text("user_id").notNull().references(() => analyticsUsers.id, { onDelete: "cascade" }), fileKey: text("file_key").notNull(), cleanedAt: timestamp("cleaned_at"),
}, t => ({ pk: primaryKey({ columns: [t.userId,t.fileKey] }) }));
export const processingLeases = pgTable("processing_leases", {
 id: uuid("id").primaryKey(), userId: text("user_id").notNull().references(() => analyticsUsers.id, { onDelete: "cascade" }), expiresAt: timestamp("expires_at").notNull(),
});
