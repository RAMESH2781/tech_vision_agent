import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Download, Share, TrendingUp, Target, Shield, Users, Lightbulb, ChevronRight, Star, AlertTriangle, CheckCircle, Activity, BarChart3, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter } from "recharts";
import { useState, useEffect } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import AriLabLogo from "@/components/AriLabLogo";
import RadarChart from "@/components/RadarChart";
import CircularProgress from "@/components/CircularProgress";

interface Report {
  id: string;
  title: string;
  query: string;
  executiveSummary: string;
  feasibilityScore: string;
  trendData: Array<{ month: string; interest: number }>;
  recommendations: string[];
  reportData?: any;
  createdAt: string;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" }
  }
};

const flipVariants = {
  front: { rotateY: 0 },
  back: { rotateY: 180 }
};

export default function ReportPage() {
  const { id } = useParams();
  const { toast } = useToast();
  const [flippedCards, setFlippedCards] = useState<Set<number>>(new Set());

  const { data: report, isLoading, error } = useQuery<Report>({
    queryKey: ['/api/reports', id],
    enabled: !!id
  });

  const flipCard = (index: number) => {
    setFlippedCards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const exportMutation = useMutation({
    mutationFn: async () => {
      if (!report) throw new Error("No report data");
      
      // Create enhanced PDF with AriLab branding
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      let yPosition = margin;

      const addWrappedText = (text: string, x: number, y: number, maxWidth: number, fontSize = 10, fontStyle = 'normal') => {
        pdf.setFontSize(fontSize);
        pdf.setFont(undefined, fontStyle);
        const lines = pdf.splitTextToSize(text, maxWidth);
        pdf.text(lines, x, y);
        return y + (lines.length * fontSize * 0.5);
      };

      const addColoredBox = (x: number, y: number, width: number, height: number, color: string) => {
        pdf.setFillColor(color);
        pdf.rect(x, y, width, height, 'F');
      };

      const checkNewPage = (neededSpace: number) => {
        if (yPosition + neededSpace > pageHeight - margin) {
          pdf.addPage();
          yPosition = margin;
          // Add AriLab header on each page
          addAriLabHeader();
        }
      };

      const addAriLabHeader = () => {
        // AriLab header with gradient-like effect
        addColoredBox(0, 0, pageWidth, 15, '#4F46E5');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(12);
        pdf.setFont(undefined, 'bold');
        pdf.text('AriLab Tech Vision - Spain', margin, 10);
        pdf.text(new Date().toLocaleDateString(), pageWidth - margin - 20, 10);
        pdf.setTextColor(0, 0, 0);
        yPosition = 25;
      };

      // Cover Page
      addAriLabHeader();
      
      // Main title with styling
      addColoredBox(margin, yPosition, pageWidth - 2 * margin, 30, '#F97316');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(20);
      pdf.setFont(undefined, 'bold');
      const titleY = yPosition + 20;
      pdf.text(report.reportData?.title || report.title, margin + 5, titleY);
      pdf.setTextColor(0, 0, 0);
      yPosition += 40;

      // Key highlights section
      yPosition += 10;
      if (data.highlights) {
        pdf.setFontSize(14);
        pdf.setFont(undefined, 'bold');
        yPosition = addWrappedText("🎯 Key Highlights", margin, yPosition, pageWidth - 2 * margin, 14, 'bold');
        
        yPosition += 10;
        pdf.setFontSize(11);
        pdf.setFont(undefined, 'normal');
        data.highlights.forEach((highlight: string, index: number) => {
          yPosition += 5;
          yPosition = addWrappedText(`• ${highlight}`, margin + 10, yPosition, pageWidth - 2 * margin - 10);
        });
      }

      // Executive Summary
      checkNewPage(60);
      yPosition += 15;
      addColoredBox(margin, yPosition, pageWidth - 2 * margin, 8, '#EEF2FF');
      pdf.setFontSize(16);
      pdf.setFont(undefined, 'bold');
      yPosition = addWrappedText("📋 Executive Summary", margin + 5, yPosition + 6, pageWidth - 2 * margin, 16, 'bold');
      
      yPosition += 10;
      pdf.setFontSize(11);
      pdf.setFont(undefined, 'normal');
      yPosition = addWrappedText(report.executiveSummary, margin, yPosition, pageWidth - 2 * margin);
      
      if (data.keyTakeaway) {
        yPosition += 10;
        addColoredBox(margin, yPosition, pageWidth - 2 * margin, 15, '#FEF3C7');
        pdf.setFont(undefined, 'bold');
        yPosition = addWrappedText(`🎯 Key Takeaway: ${data.keyTakeaway}`, margin + 5, yPosition + 8, pageWidth - 2 * margin - 10, 11, 'bold');
        yPosition += 10;
      }

      // Technology Overview
      if (data.technologyOverview) {
        checkNewPage(80);
        yPosition += 15;
        addColoredBox(margin, yPosition, pageWidth - 2 * margin, 8, '#EEF2FF');
        pdf.setFontSize(16);
        pdf.setFont(undefined, 'bold');
        yPosition = addWrappedText("🔬 Technology Overview", margin + 5, yPosition + 6, pageWidth - 2 * margin, 16, 'bold');
        
        yPosition += 15;
        pdf.setFontSize(11);
        pdf.setFont(undefined, 'normal');
        yPosition = addWrappedText(`Definition: ${data.technologyOverview.definition}`, margin, yPosition, pageWidth - 2 * margin);
        
        yPosition += 10;
        yPosition = addWrappedText(`R&D Status: ${data.technologyOverview.rdStatus}`, margin, yPosition, pageWidth - 2 * margin);
        
        if (data.technologyOverview.githubActivity) {
          yPosition += 8;
          yPosition = addWrappedText(`GitHub Activity: ${data.technologyOverview.githubActivity}`, margin, yPosition, pageWidth - 2 * margin);
        }
        
        if (data.technologyOverview.newsInsights) {
          yPosition += 8;
          yPosition = addWrappedText(`News Insights: ${data.technologyOverview.newsInsights}`, margin, yPosition, pageWidth - 2 * margin);
        }
        
        yPosition += 10;
        yPosition = addWrappedText(`Impacted Industries: ${data.technologyOverview.impactedIndustries.join(', ')}`, margin, yPosition, pageWidth - 2 * margin);
      }

      // Feasibility & Assessment
      checkNewPage(60);
      yPosition += 15;
      addColoredBox(margin, yPosition, pageWidth - 2 * margin, 8, '#FEF3C7');
      pdf.setFontSize(16);
      pdf.setFont(undefined, 'bold');
      yPosition = addWrappedText("⚡ Feasibility & Assessment", margin + 5, yPosition + 6, pageWidth - 2 * margin, 16, 'bold');
      
      yPosition += 15;
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'bold');
      yPosition = addWrappedText(`Feasibility Score: ${report.feasibilityScore}/10`, margin, yPosition, pageWidth - 2 * margin, 12, 'bold');
      
      if (data.adoptionTimeline) {
        yPosition += 8;
        yPosition = addWrappedText(`Adoption Timeline: ${data.adoptionTimeline}`, margin, yPosition, pageWidth - 2 * margin);
      }
      
      if (data.maturityStage) {
        yPosition += 8;
        yPosition = addWrappedText(`Maturity Stage: ${data.maturityStage}`, margin, yPosition, pageWidth - 2 * margin);
      }

      // Market Trends with News Integration
      if (data.marketTrends) {
        checkNewPage(80);
        yPosition += 15;
        addColoredBox(margin, yPosition, pageWidth - 2 * margin, 8, '#DCFCE7');
        pdf.setFontSize(16);
        pdf.setFont(undefined, 'bold');
        yPosition = addWrappedText("📈 Market Trends & Signals", margin + 5, yPosition + 6, pageWidth - 2 * margin, 16, 'bold');
        
        yPosition += 15;
        pdf.setFontSize(11);
        pdf.setFont(undefined, 'normal');
        data.marketTrends.slice(0, 6).forEach((trend: string) => {
          yPosition += 6;
          yPosition = addWrappedText(`• ${trend}`, margin + 5, yPosition, pageWidth - 2 * margin - 10);
        });

        if (data.investmentSignals) {
          yPosition += 10;
          addColoredBox(margin, yPosition, pageWidth - 2 * margin, 25, '#F0FDF4');
          pdf.setFont(undefined, 'bold');
          yPosition = addWrappedText("💰 Investment Signals", margin + 5, yPosition + 8, pageWidth - 2 * margin);
          pdf.setFont(undefined, 'normal');
          yPosition += 5;
          yPosition = addWrappedText(`• Funding: ${data.investmentSignals.funding}`, margin + 10, yPosition, pageWidth - 2 * margin - 15);
          yPosition += 5;
          yPosition = addWrappedText(`• Corporate Adoption: ${data.investmentSignals.corporateAdoption}`, margin + 10, yPosition, pageWidth - 2 * margin - 15);
          yPosition += 5;
          yPosition = addWrappedText(`• Patents: ${data.investmentSignals.patents}`, margin + 10, yPosition, pageWidth - 2 * margin - 15);
          yPosition += 10;
        }
      }

      // Opportunities & Strategic Focus
      if (data.opportunities) {
        checkNewPage(100);
        yPosition += 15;
        addColoredBox(margin, yPosition, pageWidth - 2 * margin, 8, '#FEF3C7');
        pdf.setFontSize(16);
        pdf.setFont(undefined, 'bold');
        yPosition = addWrappedText("🎯 Strategic Opportunities", margin + 5, yPosition + 6, pageWidth - 2 * margin, 16, 'bold');
        
        yPosition += 15;
        pdf.setFontSize(11);
        data.opportunities.slice(0, 4).forEach((opp: any, index: number) => {
          yPosition += 10;
          pdf.setFont(undefined, 'bold');
          yPosition = addWrappedText(`${index + 1}. ${opp.title}`, margin, yPosition, pageWidth - 2 * margin, 11, 'bold');
          pdf.setFont(undefined, 'normal');
          yPosition += 5;
          yPosition = addWrappedText(`   ${opp.description}`, margin, yPosition, pageWidth - 2 * margin);
          yPosition += 5;
          pdf.setFont(undefined, 'italic');
          yPosition = addWrappedText(`   💡 Potential: ${opp.potential}`, margin, yPosition, pageWidth - 2 * margin, 10);
        });
      }

      // Strategic Recommendations with Priority Coding
      if (data.recommendations) {
        checkNewPage(100);
        yPosition += 15;
        addColoredBox(margin, yPosition, pageWidth - 2 * margin, 8, '#EEF2FF');
        pdf.setFontSize(16);
        pdf.setFont(undefined, 'bold');
        yPosition = addWrappedText("🚀 Strategic Recommendations", margin + 5, yPosition + 6, pageWidth - 2 * margin, 16, 'bold');
        
        yPosition += 15;
        pdf.setFontSize(11);
        data.recommendations.forEach((rec: any, index: number) => {
          yPosition += 12;
          
          // Color code by priority
          const priorityColor = rec.priority.includes('🚀') ? '#FEE2E2' : 
                               rec.priority.includes('👀') ? '#FEF3C7' : '#F3F4F6';
          addColoredBox(margin, yPosition, pageWidth - 2 * margin, 20, priorityColor);
          
          pdf.setFont(undefined, 'bold');
          yPosition = addWrappedText(`${rec.timeframe} - ${rec.priority}`, margin + 5, yPosition + 8, pageWidth - 2 * margin - 10, 11, 'bold');
          pdf.setFont(undefined, 'normal');
          yPosition += 5;
          yPosition = addWrappedText(`${rec.action}`, margin + 5, yPosition, pageWidth - 2 * margin - 10);
          yPosition += 8;
        });
      }

      // API Integration Status (Enhanced Footer)
      if (data.apiInsights) {
        checkNewPage(40);
        yPosition += 15;
        addColoredBox(margin, yPosition, pageWidth - 2 * margin, 8, '#F0F9FF');
        pdf.setFontSize(14);
        pdf.setFont(undefined, 'bold');
        yPosition = addWrappedText("🔧 Enhanced Analysis Integration", margin + 5, yPosition + 6, pageWidth - 2 * margin, 14, 'bold');
        
        yPosition += 15;
        pdf.setFontSize(10);
        pdf.setFont(undefined, 'normal');
        yPosition = addWrappedText(`AI Analysis: ${data.apiInsights.aiAnalysisStatus}`, margin, yPosition, pageWidth - 2 * margin);
        yPosition += 5;
        yPosition = addWrappedText(`News Data: ${data.apiInsights.newsDataStatus}`, margin, yPosition, pageWidth - 2 * margin);
        yPosition += 5;
        yPosition = addWrappedText(`GitHub Data: ${data.apiInsights.githubDataStatus}`, margin, yPosition, pageWidth - 2 * margin);
        yPosition += 5;
        yPosition = addWrappedText(`Last Updated: ${new Date(data.apiInsights.lastUpdated).toLocaleString()}`, margin, yPosition, pageWidth - 2 * margin);
      }

      // Footer on last page
      pdf.setFontSize(8);
      pdf.setTextColor(128, 128, 128);
      pdf.text(`Generated by AriLab Tech Vision Platform - ${new Date().toLocaleDateString()}`, margin, pageHeight - 10);
      pdf.text(`Report ID: ${report.id}`, pageWidth - margin - 40, pageHeight - 10);

      const fileName = `AriLab_Tech_Vision_Report_${(report.reportData?.query || report.query).replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().getTime()}.pdf`;
      pdf.save(fileName);
      
      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: "🎉 Report Exported Successfully",
        description: "Your comprehensive AriLab Tech Vision Report with enhanced animations and analysis has been downloaded.",
      });
    },
    onError: () => {
      toast({
        title: "Export Failed", 
        description: "Unable to export the report. Please try again.",
        variant: "destructive",
      });
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div 
            className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full mx-auto mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
          <p className="text-muted-foreground font-medium">Loading Tech Vision Report...</p>
        </motion.div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="text-destructive mb-4">Report not found</p>
          <Button onClick={() => window.history.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </Button>
        </motion.div>
      </div>
    );
  }

  const feasibilityScore = parseFloat(report.feasibilityScore);
  const data = report.reportData || {};

  // Sample radar chart data
  const radarData = {
    feasibility: feasibilityScore * 10,
    marketAdoption: 75,
    risk: 30,
    investmentActivity: 85,
    rdActivity: 90
  };

  // Sample competitor data
  const competitorData = [
    { name: "Microsoft", innovation: 85, adoption: 90 },
    { name: "Google", innovation: 90, adoption: 85 },
    { name: "Amazon", innovation: 80, adoption: 95 },
    { name: "OpenAI", innovation: 95, adoption: 70 },
    { name: "Meta", innovation: 75, adoption: 80 },
  ];

  // Opportunities and Risks data
  const opportunitiesRisks = data.opportunities?.slice(0, 4).map((opp: any, index: number) => ({
    opportunity: opp,
    risk: data.risks?.[index] || { 
      category: "Market Risk", 
      level: "Medium", 
      description: "Potential market volatility and competition" 
    }
  })) || [];

  // Timeline roadmap data
  const timelineItems = [
    { period: "Near-term", timeframe: "1-2 years", status: "active", description: "Pilot implementation" },
    { period: "Mid-term", timeframe: "3-5 years", status: "planned", description: "Scale deployment" },
    { period: "Long-term", timeframe: "5+ years", status: "future", description: "Full integration" }
  ];

  return (
    <motion.div 
      className="min-h-screen bg-gray-50 dark:bg-gray-900"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* Header */}
      <motion.div 
        className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-orange-500 shadow-xl"
        variants={itemVariants}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <AriLabLogo className="text-white" />
              <div className="border-l border-white/20 pl-6">
                <h1 className="text-2xl font-bold text-white" data-testid="report-title">
                  📊 Tech Vision Report – {data.query || report.query}
                </h1>
                <p className="text-indigo-100 text-sm mt-1">Advanced Technology Analysis & Strategic Insights</p>
              </div>
            </div>
            
            <div className="text-right text-white">
              <p className="text-sm opacity-90">Generated on</p>
              <p className="font-semibold">{data.date || new Date(report.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Executive Summary */}
        <motion.div variants={itemVariants} className="mb-8">
          <Card className="bg-white dark:bg-gray-800 shadow-xl border-0 rounded-2xl overflow-hidden" data-testid="card-executive-summary">
            <CardHeader className="bg-gradient-to-r from-indigo-50 to-orange-50 dark:from-indigo-900/20 dark:to-orange-900/20">
              <CardTitle className="flex items-center space-x-3 text-xl">
                <motion.div
                  className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-orange-500 rounded-lg flex items-center justify-center"
                  whileHover={{ scale: 1.05 }}
                >
                  <Lightbulb className="w-5 h-5 text-white" />
                </motion.div>
                <span>Executive Summary</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <motion.p 
                className="text-muted-foreground leading-relaxed text-lg mb-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.8 }}
              >
                {report.executiveSummary}
              </motion.p>
              {data.keyTakeaway && (
                <motion.div 
                  className="bg-gradient-to-r from-indigo-100 to-orange-100 dark:from-indigo-900/30 dark:to-orange-900/30 border-l-4 border-gradient-to-b from-indigo-500 to-orange-500 p-4 rounded-r-lg"
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.6 }}
                >
                  <p className="font-semibold text-indigo-800 dark:text-indigo-200">
                    Key Takeaway: {data.keyTakeaway}
                  </p>
                </motion.div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Feasibility & Adoption */}
            <motion.div variants={itemVariants}>
              <Card className="bg-white dark:bg-gray-800 shadow-xl border-0 rounded-2xl overflow-hidden" data-testid="card-feasibility">
                <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20">
                  <CardTitle className="flex items-center space-x-3 text-xl">
                    <motion.div
                      className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center"
                      whileHover={{ scale: 1.05 }}
                    >
                      <Target className="w-5 h-5 text-white" />
                    </motion.div>
                    <span>Feasibility & Adoption</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="text-center">
                      <CircularProgress 
                        value={feasibilityScore} 
                        max={10}
                        size={140}
                        label="Feasibility Score"
                      />
                      <motion.div
                        className="mt-4"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.8 }}
                      >
                        <Badge variant={feasibilityScore >= 8 ? "default" : feasibilityScore >= 6 ? "secondary" : "destructive"}>
                          {feasibilityScore >= 8 ? 'Highly Feasible' :
                           feasibilityScore >= 6 ? 'Moderately Feasible' :
                           'Low Feasibility'}
                        </Badge>
                      </motion.div>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-4">Adoption Timeline</h4>
                      <div className="space-y-4">
                        {timelineItems.map((item, index) => (
                          <motion.div
                            key={index}
                            className="flex items-center space-x-3"
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 2 + index * 0.2 }}
                          >
                            <motion.div
                              className={`w-3 h-3 rounded-full ${
                                item.status === 'active' ? 'bg-indigo-500' :
                                item.status === 'planned' ? 'bg-orange-500' :
                                'bg-gray-300'
                              }`}
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ delay: 2.2 + index * 0.2, type: "spring", stiffness: 400 }}
                            />
                            <div>
                              <p className="font-medium text-sm">{item.period}</p>
                              <p className="text-xs text-muted-foreground">{item.timeframe}</p>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                      
                      {data.maturityStage && (
                        <motion.div
                          className="mt-6 p-3 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-lg"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 2.8 }}
                        >
                          <p className="text-sm font-medium">Maturity Stage</p>
                          <p className="text-sm text-muted-foreground">{data.maturityStage}</p>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Radar Chart */}
            <motion.div variants={itemVariants}>
              <Card className="bg-white dark:bg-gray-800 shadow-xl border-0 rounded-2xl overflow-hidden" data-testid="card-radar-chart">
                <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20">
                  <CardTitle className="flex items-center space-x-3 text-xl">
                    <motion.div
                      className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center"
                      whileHover={{ scale: 1.05 }}
                    >
                      <Activity className="w-5 h-5 text-white" />
                    </motion.div>
                    <span>Technology Assessment Radar</span>
                  </CardTitle>
                  <CardDescription>Multi-dimensional analysis of key technology metrics</CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <RadarChart data={radarData} className="w-full" />
                </CardContent>
              </Card>
            </motion.div>

            {/* Market Trends */}
            <motion.div variants={itemVariants}>
              <Card className="bg-white dark:bg-gray-800 shadow-xl border-0 rounded-2xl overflow-hidden" data-testid="card-market-trends">
                <CardHeader className="bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20">
                  <CardTitle className="flex items-center space-x-3 text-xl">
                    <motion.div
                      className="w-10 h-10 bg-gradient-to-br from-green-500 to-teal-500 rounded-lg flex items-center justify-center"
                      whileHover={{ scale: 1.05 }}
                    >
                      <TrendingUp className="w-5 h-5 text-white" />
                    </motion.div>
                    <span>Market Trends</span>
                  </CardTitle>
                  <CardDescription>Interest and adoption patterns over time</CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="h-80 mb-6">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={report.trendData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                        <YAxis stroke="hsl(var(--muted-foreground))" />
                        <Tooltip 
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="interest" 
                          stroke="url(#gradient)"
                          strokeWidth={3}
                          dot={{ fill: "hsl(238.7 83.5% 66.7%)", strokeWidth: 2, r: 5 }}
                          activeDot={{ r: 8, stroke: "hsl(238.7 83.5% 66.7%)", strokeWidth: 2 }}
                        />
                        <defs>
                          <linearGradient id="gradient" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="hsl(238.7 83.5% 66.7%)" />
                            <stop offset="100%" stopColor="hsl(20.5 90.2% 48.2%)" />
                          </linearGradient>
                        </defs>
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  
                  {data.marketTrends && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {data.marketTrends.slice(0, 4).map((trend: string, index: number) => (
                        <motion.div
                          key={index}
                          className="p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 hover:shadow-lg transition-all duration-300"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 3 + index * 0.1 }}
                          whileHover={{ y: -2, scale: 1.02 }}
                        >
                          <div className="flex items-start space-x-3">
                            <div className="w-2 h-2 bg-gradient-to-r from-indigo-500 to-orange-500 rounded-full mt-2"></div>
                            <p className="text-sm font-medium">{trend}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Opportunities & Risks */}
            <motion.div variants={itemVariants}>
              <Card className="bg-white dark:bg-gray-800 shadow-xl border-0 rounded-2xl overflow-hidden" data-testid="card-opportunities-risks">
                <CardHeader className="bg-gradient-to-r from-yellow-50 to-red-50 dark:from-yellow-900/20 dark:to-red-900/20">
                  <CardTitle className="flex items-center space-x-3 text-xl">
                    <motion.div
                      className="w-10 h-10 bg-gradient-to-br from-yellow-500 to-red-500 rounded-lg flex items-center justify-center"
                      whileHover={{ scale: 1.05 }}
                    >
                      <Shield className="w-5 h-5 text-white" />
                    </motion.div>
                    <span>Opportunities & Risks</span>
                  </CardTitle>
                  <CardDescription>Click cards to flip between opportunities and risks</CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {opportunitiesRisks.map((item: any, index: number) => (
                      <motion.div
                        key={index}
                        className="relative h-48 cursor-pointer perspective-1000"
                        onClick={() => flipCard(index)}
                        whileHover={{ scale: 1.02 }}
                        style={{ perspective: "1000px" }}
                        data-testid={`flip-card-${index}`}
                      >
                        <motion.div
                          className="relative w-full h-full transition-transform duration-600 preserve-3d"
                          animate={{ rotateY: flippedCards.has(index) ? 180 : 0 }}
                          style={{ transformStyle: "preserve-3d" }}
                        >
                          {/* Front - Opportunity */}
                          <div 
                            className="absolute inset-0 w-full h-full bg-gradient-to-br from-green-100 to-green-200 dark:from-green-900/40 dark:to-green-800/40 rounded-lg p-4 border border-green-300 dark:border-green-600 backface-hidden"
                            style={{ backfaceVisibility: "hidden" }}
                          >
                            <div className="flex items-start justify-between mb-2">
                              <CheckCircle className="w-5 h-5 text-green-600" />
                              <Badge variant="default" className="bg-green-600">Opportunity</Badge>
                            </div>
                            <h4 className="font-semibold text-green-800 dark:text-green-200 mb-2">{item.opportunity?.title || 'Market Opportunity'}</h4>
                            <p className="text-sm text-green-700 dark:text-green-300 mb-3">{item.opportunity?.description || 'Significant growth potential in target market'}</p>
                            <p className="text-xs font-medium text-green-600 dark:text-green-400">💡 {item.opportunity?.potential || 'High growth potential'}</p>
                          </div>
                          
                          {/* Back - Risk */}
                          <div 
                            className="absolute inset-0 w-full h-full bg-gradient-to-br from-red-100 to-red-200 dark:from-red-900/40 dark:to-red-800/40 rounded-lg p-4 border border-red-300 dark:border-red-600 backface-hidden"
                            style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                          >
                            <div className="flex items-start justify-between mb-2">
                              <AlertTriangle className="w-5 h-5 text-red-600" />
                              <Badge variant="destructive" className="bg-red-600">{item.risk?.level || 'Medium'} Risk</Badge>
                            </div>
                            <h4 className="font-semibold text-red-800 dark:text-red-200 mb-2">{item.risk?.category || 'Market Risk'}</h4>
                            <p className="text-sm text-red-700 dark:text-red-300">{item.risk?.description || 'Market volatility and competition challenges'}</p>
                          </div>
                        </motion.div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Competitor & Ecosystem */}
            <motion.div variants={itemVariants}>
              <Card className="bg-white dark:bg-gray-800 shadow-xl border-0 rounded-2xl overflow-hidden" data-testid="card-ecosystem">
                <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
                  <CardTitle className="flex items-center space-x-3 text-xl">
                    <motion.div
                      className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center"
                      whileHover={{ scale: 1.05 }}
                    >
                      <Users className="w-5 h-5 text-white" />
                    </motion.div>
                    <span>Competitor & Ecosystem Analysis</span>
                  </CardTitle>
                  <CardDescription>Innovation vs Adoption scatter plot</CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <ScatterChart data={competitorData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis 
                          dataKey="innovation" 
                          name="Innovation"
                          stroke="hsl(var(--muted-foreground))"
                          label={{ value: 'Innovation Score', position: 'insideBottom', offset: -5 }}
                        />
                        <YAxis 
                          dataKey="adoption" 
                          name="Adoption"
                          stroke="hsl(var(--muted-foreground))"
                          label={{ value: 'Adoption Rate', angle: -90, position: 'insideLeft' }}
                        />
                        <Tooltip 
                          cursor={{ strokeDasharray: '3 3' }}
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const data = payload[0].payload;
                              return (
                                <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg">
                                  <p className="font-semibold">{data.name}</p>
                                  <p className="text-sm">Innovation: {data.innovation}%</p>
                                  <p className="text-sm">Adoption: {data.adoption}%</p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Scatter 
                          dataKey="adoption" 
                          fill="hsl(238.7 83.5% 66.7%)"
                        />
                      </ScatterChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            
            {/* Strategic Recommendations */}
            <motion.div variants={itemVariants}>
              <Card className="bg-white dark:bg-gray-800 shadow-xl border-0 rounded-2xl overflow-hidden" data-testid="card-recommendations">
                <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20">
                  <CardTitle className="flex items-center space-x-3">
                    <motion.div
                      className="w-8 h-8 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-lg flex items-center justify-center"
                      whileHover={{ scale: 1.05 }}
                    >
                      <CheckCircle className="w-4 h-4 text-white" />
                    </motion.div>
                    <span>Strategic Recommendations</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    {(data.recommendations || []).slice(0, 5).map((rec: any, index: number) => (
                      <motion.div
                        key={index}
                        className="p-3 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-lg border border-gray-200 dark:border-gray-600"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 4 + index * 0.1 }}
                        data-testid={`recommendation-${index}`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-medium text-muted-foreground">{rec.timeframe}</span>
                          <motion.div
                            animate={rec.priority === "🚀 Adopt Now" ? { scale: [1, 1.1, 1] } : {}}
                            transition={{ duration: 2, repeat: Infinity }}
                          >
                            <Badge 
                              variant={rec.priority === "🚀 Adopt Now" ? "default" : rec.priority === "👀 Monitor" ? "secondary" : "outline"}
                              className={rec.priority === "🚀 Adopt Now" ? "bg-gradient-to-r from-indigo-500 to-orange-500 text-white" : ""}
                            >
                              {rec.priority}
                            </Badge>
                          </motion.div>
                        </div>
                        <p className="text-sm">{rec.action}</p>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Export & Share */}
            <motion.div variants={itemVariants}>
              <Card className="bg-white dark:bg-gray-800 shadow-xl border-0 rounded-2xl overflow-hidden" data-testid="card-export">
                <CardHeader className="bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20">
                  <CardTitle className="flex items-center space-x-3">
                    <motion.div
                      className="w-8 h-8 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-lg flex items-center justify-center"
                      whileHover={{ scale: 1.05 }}
                    >
                      <Download className="w-4 h-4 text-white" />
                    </motion.div>
                    <span>Export & Share</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-3">
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button
                      onClick={() => exportMutation.mutate()}
                      disabled={exportMutation.isPending}
                      className="w-full bg-gradient-to-r from-indigo-600 to-orange-500 hover:from-indigo-700 hover:to-orange-600 text-white border-0 shadow-lg"
                      data-testid="button-export"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      {exportMutation.isPending ? 'Exporting...' : 'Download Report (PDF)'}
                    </Button>
                  </motion.div>
                  
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button
                      variant="outline"
                      className="w-full border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                      data-testid="button-share"
                    >
                      <Share className="w-4 h-4 mr-2" />
                      Share Report
                    </Button>
                  </motion.div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Report Details */}
            <motion.div variants={itemVariants}>
              <Card className="bg-white dark:bg-gray-800 shadow-xl border-0 rounded-2xl overflow-hidden" data-testid="card-report-details">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-3">
                    <motion.div
                      className="w-8 h-8 bg-gradient-to-br from-gray-500 to-gray-600 rounded-lg flex items-center justify-center"
                      whileHover={{ scale: 1.05 }}
                    >
                      <BarChart3 className="w-4 h-4 text-white" />
                    </motion.div>
                    <span>Report Details</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-3">
                  <div className="text-sm">
                    <p className="font-medium text-muted-foreground">Technology</p>
                    <p className="text-foreground">{report.query}</p>
                  </div>
                  <div className="text-sm">
                    <p className="font-medium text-muted-foreground">Generated</p>
                    <p className="text-foreground">
                      {new Date(report.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                  <div className="text-sm">
                    <p className="font-medium text-muted-foreground">Report ID</p>
                    <p className="text-foreground font-mono text-xs">{report.id}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}