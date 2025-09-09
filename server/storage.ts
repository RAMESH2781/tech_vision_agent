import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq, desc } from "drizzle-orm";
import { 
  type User, 
  type InsertUser, 
  type Report, 
  type InsertReport, 
  type Settings, 
  type InsertSettings,
  users, 
  reports, 
  settings 
} from "@shared/schema";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Report methods
  createReport(report: InsertReport): Promise<Report>;
  getReport(id: string): Promise<Report | undefined>;
  getReports(userId?: string): Promise<Report[]>;
  deleteReport(id: string): Promise<void>;
  
  // Settings methods
  getSettings(userId: string): Promise<Settings | undefined>;
  upsertSettings(settings: InsertSettings): Promise<Settings>;
  
  // Analytics methods
  getReportCount(): Promise<number>;
  getAverageScore(): Promise<number>;
  getPopularTechnologies(): Promise<Array<{ technology: string; count: number }>>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  // Report methods
  async createReport(report: InsertReport): Promise<Report> {
    const result = await db.insert(reports).values(report).returning();
    return result[0];
  }

  async getReport(id: string): Promise<Report | undefined> {
    const result = await db.select().from(reports).where(eq(reports.id, id));
    return result[0];
  }

  async getReports(userId?: string): Promise<Report[]> {
    if (userId) {
      return await db.select().from(reports).where(eq(reports.userId, userId)).orderBy(desc(reports.createdAt));
    }
    return await db.select().from(reports).orderBy(desc(reports.createdAt));
  }

  async deleteReport(id: string): Promise<void> {
    await db.delete(reports).where(eq(reports.id, id));
  }

  // Settings methods
  async getSettings(userId: string): Promise<Settings | undefined> {
    if (userId === "null") {
      // Get the first settings record (for simplicity, assume single user)
      const result = await db.select().from(settings).limit(1);
      return result[0];
    }
    const result = await db.select().from(settings).where(eq(settings.userId, userId));
    return result[0];
  }

  async upsertSettings(settingsData: InsertSettings): Promise<Settings> {
    // For simplicity, just insert or update the first settings record
    const existing = await db.select().from(settings).limit(1);
    
    if (existing.length > 0) {
      const result = await db
        .update(settings)
        .set(settingsData)
        .where(eq(settings.id, existing[0].id))
        .returning();
      return result[0];
    } else {
      const result = await db.insert(settings).values(settingsData).returning();
      return result[0];
    }
  }

  // Analytics methods
  async getReportCount(): Promise<number> {
    const result = await db.select().from(reports);
    return result.length;
  }

  async getAverageScore(): Promise<number> {
    const result = await db.select().from(reports);
    if (result.length === 0) return 0;
    
    const sum = result.reduce((acc, report) => acc + parseFloat(report.feasibilityScore), 0);
    return Math.round((sum / result.length) * 10) / 10;
  }

  async getPopularTechnologies(): Promise<Array<{ technology: string; count: number }>> {
    const result = await db.select().from(reports);
    
    const techCount: Record<string, number> = {};
    result.forEach(report => {
      // Extract technology keywords from query
      const words = report.query.toLowerCase().split(/\s+/);
      words.forEach(word => {
        if (word.length > 3) { // Filter out short words
          techCount[word] = (techCount[word] || 0) + 1;
        }
      });
    });

    return Object.entries(techCount)
      .map(([technology, count]) => ({ technology, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }
}

export const storage = new DatabaseStorage();
