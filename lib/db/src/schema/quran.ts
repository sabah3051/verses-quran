import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const bookmarksTable = pgTable("bookmarks", {
  id: serial("id").primaryKey(),
  verseKey: text("verse_key").notNull().unique(),
  surahNumber: integer("surah_number").notNull(),
  surahName: text("surah_name").notNull(),
  ayahNumber: integer("ayah_number").notNull(),
  page: integer("page").notNull(),
  arabicText: text("arabic_text").notNull(),
  translationText: text("translation_text").notNull(),
  note: text("note"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertBookmarkSchema = createInsertSchema(bookmarksTable).omit({
  id: true,
  createdAt: true,
});
export type InsertBookmark = z.infer<typeof insertBookmarkSchema>;
export type BookmarkRow = typeof bookmarksTable.$inferSelect;

export const studyVideosTable = pgTable("study_videos", {
  id: serial("id").primaryKey(),
  verseKey: text("verse_key"),
  surahNumber: integer("surah_number").notNull(),
  youtubeId: text("youtube_id").notNull(),
  title: text("title").notNull(),
  channelName: text("channel_name").notNull(),
  thumbnailUrl: text("thumbnail_url").notNull(),
  description: text("description"),
  source: text("source").notNull().default("curated"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertStudyVideoSchema = createInsertSchema(studyVideosTable).omit({
  id: true,
  createdAt: true,
});
export type InsertStudyVideo = z.infer<typeof insertStudyVideoSchema>;
export type StudyVideoRow = typeof studyVideosTable.$inferSelect;
