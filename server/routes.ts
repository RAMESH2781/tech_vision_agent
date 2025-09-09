import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertReportSchema, insertSettingsSchema } from "@shared/schema";

// Mock AI service for generating tech reports
async function generateTechReport(query: string) {
  // In real implementation, this would call OpenAI API
  const mockData = {
    title: `Technology Analysis: ${query}`,
    executiveSummary: `This analysis examines ${query} and its potential impact on modern business operations. The technology shows promising applications across multiple sectors with moderate to high feasibility scores.`,
    feasibilityScore: (Math.random() * 4 + 6).toFixed(1), // Random score between 6.0-10.0
    trendData: [
      { month: "Jan", interest: Math.floor(Math.random() * 30 + 70) },
      { month: "Feb", interest: Math.floor(Math.random() * 30 + 70) },
      { month: "Mar", interest: Math.floor(Math.random() * 30 + 70) },
      { month: "Apr", interest: Math.floor(Math.random() * 30 + 70) },
      { month: "May", interest: Math.floor(Math.random() * 30 + 70) },
      { month: "Jun", interest: Math.floor(Math.random() * 30 + 70) }
    ],
    recommendations: [
      `Conduct pilot implementation of ${query} in controlled environment`,
      "Evaluate ROI metrics and performance indicators",
      "Consider integration with existing technology stack",
      "Develop comprehensive training program for staff",
      "Monitor industry trends and competitive landscape"
    ]
  };
  
  return mockData;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Reports endpoints
  app.post("/api/reports/generate", async (req, res) => {
    try {
      const { query } = req.body;
      
      if (!query) {
        return res.status(400).json({ error: "Query is required" });
      }

      // Generate report using mock AI service
      const reportData = await generateTechReport(query);
      
      // Save to database
      const report = await storage.createReport({
        title: reportData.title,
        query,
        executiveSummary: reportData.executiveSummary,
        feasibilityScore: reportData.feasibilityScore,
        trendData: reportData.trendData,
        recommendations: reportData.recommendations,
        userId: null // For simplicity, not requiring auth
      });

      res.json(report);
    } catch (error) {
      console.error("Error generating report:", error);
      res.status(500).json({ error: "Failed to generate report" });
    }
  });

  app.get("/api/reports", async (req, res) => {
    try {
      const reports = await storage.getReports();
      res.json(reports);
    } catch (error) {
      console.error("Error fetching reports:", error);
      res.status(500).json({ error: "Failed to fetch reports" });
    }
  });

  app.get("/api/reports/:id", async (req, res) => {
    try {
      const report = await storage.getReport(req.params.id);
      if (!report) {
        return res.status(404).json({ error: "Report not found" });
      }
      res.json(report);
    } catch (error) {
      console.error("Error fetching report:", error);
      res.status(500).json({ error: "Failed to fetch report" });
    }
  });

  app.delete("/api/reports/:id", async (req, res) => {
    try {
      await storage.deleteReport(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting report:", error);
      res.status(500).json({ error: "Failed to delete report" });
    }
  });

  // Analytics endpoints
  app.get("/api/analytics", async (req, res) => {
    try {
      const [reportCount, averageScore, popularTechnologies] = await Promise.all([
        storage.getReportCount(),
        storage.getAverageScore(),
        storage.getPopularTechnologies()
      ]);

      res.json({
        reportCount,
        averageScore,
        popularTechnologies
      });
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // Settings endpoints
  app.get("/api/settings", async (req, res) => {
    try {
      // For simplicity, using null user ID (no user required)
      const settings = await storage.getSettings("null");
      if (!settings) {
        // Return default settings
        res.json({
          apiKey: "",
          theme: "light",
          brandColor: "#4F46E5",
          logoUrl: ""
        });
      } else {
        res.json(settings);
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.post("/api/settings", async (req, res) => {
    try {
      const validatedSettings = insertSettingsSchema.parse({
        ...req.body,
        userId: null // No user authentication required for simplicity
      });

      const settings = await storage.upsertSettings(validatedSettings);
      res.json(settings);
    } catch (error) {
      console.error("Error saving settings:", error);
      res.status(500).json({ error: "Failed to save settings" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
