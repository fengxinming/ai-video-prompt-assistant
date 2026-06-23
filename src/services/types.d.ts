import { AI_CATEGORIES } from "@/config";

export interface Template {
  name: string;
  description?: string;
  filePath: string;
  categories?: string[];
}

export interface HistoryRecord {
  name: string;
  description?: string;
  filePath: string;
  categories?: string[];
}

export interface SaveHistoryParams {
  name: string
  content: string
  description?: string
  categories?: string[]
}

export type AICategoryKey = 'all' |  keyof typeof AI_CATEGORIES;