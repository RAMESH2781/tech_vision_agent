import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft, Download, BarChart3, TrendingUp, CheckCircle, User, Calendar, Star, Target, AlertTriangle, Users, Lightbulb, Globe, BookOpen, Building, Zap, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import jsPDF from "jspdf";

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

export default function ReportPage() {
  const { id } = useParams();
  const { toast } = useToast();

  const { data: report, isLoading, error } = useQuery<Report>({
    queryKey: ['/api/reports', id],
    enabled: !!id
  });

  const exportMutation = useMutation({
    mutationFn: async () => {
      if (!report) throw new Error("No report data");
      
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      let yPosition = margin;

      const addWrappedText = (text: string, x: number, y: number, maxWidth: number, fontSize = 10) => {
        pdf.setFontSize(fontSize);
        const lines = pdf.splitTextToSize(text, maxWidth);
        pdf.text(lines, x, y);
        return y + (lines.length * fontSize * 0.5);
      };

      const checkNewPage = (neededSpace: number) => {
        if (yPosition + neededSpace > pageHeight - margin) {
          pdf.addPage();
          yPosition = margin;
        }
      };

      // Cover Section
      pdf.setFontSize(24);
      pdf.setFont(undefined, 'bold');
      yPosition = addWrappedText(report.reportData?.title || report.title, margin, yPosition, pageWidth - 2 * margin, 24);
      
      yPosition += 10;
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'normal');
      yPosition = addWrappedText(`Generated on: ${report.reportData?.date || new Date(report.createdAt).toLocaleDateString()}`, margin, yPosition, pageWidth - 2 * margin);
      
      yPosition += 15;
      pdf.setFontSize(14);
      pdf.setFont(undefined, 'bold');
      yPosition = addWrappedText("Key Highlights:", margin, yPosition, pageWidth - 2 * margin, 14);
      
      pdf.setFont(undefined, 'normal');
      pdf.setFontSize(11);
      if (report.reportData?.highlights) {
        report.reportData.highlights.forEach((highlight: string) => {
          yPosition += 5;
          yPosition = addWrappedText(`• ${highlight}`, margin + 10, yPosition, pageWidth - 2 * margin - 10);
        });
      }

      // Executive Summary
      checkNewPage(50);
      yPosition += 20;
      pdf.setFontSize(16);
      pdf.setFont(undefined, 'bold');
      yPosition = addWrappedText("Executive Summary", margin, yPosition, pageWidth - 2 * margin, 16);
      
      yPosition += 10;
      pdf.setFontSize(11);
      pdf.setFont(undefined, 'normal');
      yPosition = addWrappedText(report.executiveSummary, margin, yPosition, pageWidth - 2 * margin);
      
      if (report.reportData?.keyTakeaway) {
        yPosition += 10;
        pdf.setFont(undefined, 'bold');
        yPosition = addWrappedText(`Key Takeaway: ${report.reportData.keyTakeaway}`, margin, yPosition, pageWidth - 2 * margin);
      }

      // Feasibility Score
      checkNewPage(40);
      yPosition += 20;
      pdf.setFontSize(16);
      pdf.setFont(undefined, 'bold');
      yPosition = addWrappedText("Feasibility & Adoption Score", margin, yPosition, pageWidth - 2 * margin, 16);
      
      yPosition += 10;
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'normal');
      yPosition = addWrappedText(`Feasibility Score: ${report.feasibilityScore}/10`, margin, yPosition, pageWidth - 2 * margin);
      
      if (report.reportData?.adoptionTimeline) {
        yPosition += 7;
        yPosition = addWrappedText(`Adoption Timeline: ${report.reportData.adoptionTimeline}`, margin, yPosition, pageWidth - 2 * margin);
      }
      
      if (report.reportData?.maturityStage) {
        yPosition += 7;
        yPosition = addWrappedText(`Maturity Stage: ${report.reportData.maturityStage}`, margin, yPosition, pageWidth - 2 * margin);
      }

      // Technology Overview
      if (report.reportData?.technologyOverview) {
        checkNewPage(60);
        yPosition += 20;
        pdf.setFontSize(16);
        pdf.setFont(undefined, 'bold');
        yPosition = addWrappedText("Technology Overview", margin, yPosition, pageWidth - 2 * margin, 16);
        
        yPosition += 10;
        pdf.setFontSize(11);
        pdf.setFont(undefined, 'normal');
        yPosition = addWrappedText(report.reportData.technologyOverview.definition, margin, yPosition, pageWidth - 2 * margin);
        
        yPosition += 10;
        yPosition = addWrappedText(`R&D Status: ${report.reportData.technologyOverview.rdStatus}`, margin, yPosition, pageWidth - 2 * margin);
        
        yPosition += 10;
        yPosition = addWrappedText(`Impacted Industries: ${report.reportData.technologyOverview.impactedIndustries.join(', ')}`, margin, yPosition, pageWidth - 2 * margin);
      }

      // Strategic Recommendations
      if (report.reportData?.recommendations) {
        checkNewPage(60);
        yPosition += 20;
        pdf.setFontSize(16);
        pdf.setFont(undefined, 'bold');
        yPosition = addWrappedText("Strategic Recommendations", margin, yPosition, pageWidth - 2 * margin, 16);
        
        yPosition += 10;
        pdf.setFontSize(11);
        pdf.setFont(undefined, 'normal');
        report.reportData.recommendations.forEach((rec: any) => {
          yPosition += 8;
          pdf.setFont(undefined, 'bold');
          yPosition = addWrappedText(`${rec.timeframe} - ${rec.priority}:`, margin, yPosition, pageWidth - 2 * margin);
          pdf.setFont(undefined, 'normal');
          yPosition += 3;
          yPosition = addWrappedText(rec.action, margin + 10, yPosition, pageWidth - 2 * margin - 10);
        });
      }

      const fileName = `${(report.reportData?.title || report.title).replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
      pdf.save(fileName);
      
      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: "Report Exported",
        description: "Your comprehensive PDF report has been downloaded successfully.",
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
      <div className="min-h-screen bg-muted flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading comprehensive report...</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-muted flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive mb-4">Report not found</p>
          <Button onClick={() => window.history.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  const feasibilityScore = parseFloat(report.feasibilityScore);
  const data = report.reportData || {};

  const riskColors = {
    Low: '#22c55e',
    Medium: '#f59e0b', 
    High: '#ef4444'
  };

  const geographicData = data.ecosystem?.geographicAdoption ? 
    Object.entries(data.ecosystem.geographicAdoption).map(([name, value]) => ({
      name,
      value: parseInt(value as string)
    })) : [];

  return (
    <div className="min-h-screen bg-muted">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.history.back()}
                className="text-white hover:bg-white/10"
                data-testid="button-back"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-white" data-testid="report-title">
                  📊 Tech Vision Report
                </h1>
                <p className="text-indigo-200 text-sm">{data.title || report.title}</p>
              </div>
            </div>
            
            <Button
              onClick={() => exportMutation.mutate()}
              disabled={exportMutation.isPending}
              className="bg-white/10 hover:bg-white/20 text-white border-white/20"
              data-testid="button-export"
            >
              <Download className="w-4 h-4 mr-2" />
              {exportMutation.isPending ? 'Exporting...' : 'Export PDF'}
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Cover Section */}
        <Card className="mb-8" data-testid="card-cover">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold">{data.title || report.title}</CardTitle>
            <CardDescription className="text-lg">
              Generated on: {data.date || new Date(report.createdAt).toLocaleDateString()}
            </CardDescription>
            {data.highlights && (
              <div className="mt-4 space-y-2">
                {data.highlights.map((highlight: string, index: number) => (
                  <Badge key={index} variant="secondary" className="mx-1">
                    {highlight}
                  </Badge>
                ))}
              </div>
            )}
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Executive Summary */}
            <Card data-testid="card-executive-summary">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <User className="w-5 h-5 text-primary" />
                  <span>Executive Summary</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  {report.executiveSummary}
                </p>
                {data.keyTakeaway && (
                  <div className="bg-primary/10 border-l-4 border-primary p-4 rounded">
                    <p className="font-semibold">Key Takeaway: {data.keyTakeaway}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Technology Overview */}
            {data.technologyOverview && (
              <Card data-testid="card-technology-overview">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Lightbulb className="w-5 h-5 text-primary" />
                    <span>Technology Overview</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Definition</h4>
                    <p className="text-sm text-muted-foreground">{data.technologyOverview.definition}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">R&D Status</h4>
                    <p className="text-sm text-muted-foreground">{data.technologyOverview.rdStatus}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Impacted Industries</h4>
                    <div className="flex flex-wrap gap-2">
                      {data.technologyOverview.impactedIndustries.map((industry: string, index: number) => (
                        <Badge key={index} variant="outline">{industry}</Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Trend Chart */}
            <Card data-testid="card-trend-chart">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  <span>Interest Trend Analysis</span>
                </CardTitle>
                <CardDescription>
                  Technology interest and adoption trends over the past 6 months
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={report.trendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Line 
                        type="monotone" 
                        dataKey="interest" 
                        stroke="hsl(var(--primary))" 
                        strokeWidth={3}
                        dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Market Trends & Signals */}
            {data.marketTrends && (
              <Card data-testid="card-market-trends">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Globe className="w-5 h-5 text-primary" />
                    <span>Market Trends & Signals</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {data.marketTrends.map((trend: string, index: number) => (
                      <div key={index} className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                        <p className="text-sm">{trend}</p>
                      </div>
                    ))}
                  </div>
                  
                  {data.investmentSignals && (
                    <div className="mt-6 bg-muted p-4 rounded-lg">
                      <h4 className="font-semibold mb-3">Investment Signals</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Funding:</span>
                          <p className="text-muted-foreground">{data.investmentSignals.funding}</p>
                        </div>
                        <div>
                          <span className="font-medium">Corporate Adoption:</span>
                          <p className="text-muted-foreground">{data.investmentSignals.corporateAdoption}</p>
                        </div>
                        <div>
                          <span className="font-medium">Patents:</span>
                          <p className="text-muted-foreground">{data.investmentSignals.patents}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Opportunities & Use Cases */}
            {data.opportunities && (
              <Card data-testid="card-opportunities">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="w-5 h-5 text-primary" />
                    <span>Opportunities & Use Cases</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {data.opportunities.map((opp: any, index: number) => (
                    <div key={index} className="border-l-4 border-primary/20 pl-4">
                      <h4 className="font-semibold text-primary">{opp.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{opp.description}</p>
                      <p className="text-sm font-medium text-green-600 mt-2">💡 {opp.potential}</p>
                    </div>
                  ))}
                  
                  {data.useCases && (
                    <div className="mt-6">
                      <h4 className="font-semibold mb-3">Industry Use Cases</h4>
                      <div className="space-y-2">
                        {data.useCases.map((useCase: string, index: number) => (
                          <div key={index} className="bg-muted p-3 rounded text-sm">
                            {useCase}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Risks & Challenges */}
            {data.risks && (
              <Card data-testid="card-risks">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <AlertTriangle className="w-5 h-5 text-destructive" />
                    <span>Risks & Challenges</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {data.risks.map((risk: any, index: number) => (
                      <div key={index} className="flex items-start justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <Badge 
                              variant={risk.level === 'High' ? 'destructive' : risk.level === 'Medium' ? 'secondary' : 'default'}
                            >
                              {risk.level} Risk
                            </Badge>
                            <span className="font-medium">{risk.category}</span>
                          </div>
                          <p className="text-sm text-muted-foreground">{risk.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Strategic Recommendations */}
            <Card data-testid="card-recommendations">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-primary" />
                  <span>Strategic Recommendations</span>
                </CardTitle>
                <CardDescription>
                  Actionable insights and next steps for implementation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(data.recommendations || []).map((rec: any, index: number) => (
                    <div
                      key={index}
                      className="flex items-start space-x-3 p-4 bg-muted rounded-lg border-l-4 border-primary/20"
                      data-testid={`recommendation-${index}`}
                    >
                      <div className="flex-shrink-0 w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center mt-0.5">
                        <span className="text-primary font-semibold text-sm">{index + 1}</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="text-sm font-medium">{rec.timeframe}</span>
                          <Badge variant="outline">{rec.priority}</Badge>
                        </div>
                        <p className="text-sm leading-relaxed">{rec.action}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* Feasibility Score */}
            <Card data-testid="card-feasibility-score">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  <span>Feasibility Score</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center mb-4">
                  <div className="text-4xl font-bold text-primary mb-2">
                    {feasibilityScore.toFixed(1)}
                  </div>
                  <div className="flex items-center justify-center space-x-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-5 h-5 ${
                          star <= feasibilityScore / 2 
                            ? 'text-yellow-400 fill-yellow-400' 
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-muted-foreground text-sm mt-2">
                    {feasibilityScore >= 8 ? 'Highly Feasible' :
                     feasibilityScore >= 6 ? 'Moderately Feasible' :
                     'Low Feasibility'}
                  </p>
                </div>
                <Progress value={feasibilityScore * 10} className="h-3" />
                
                {data.adoptionTimeline && (
                  <div className="mt-4 p-3 bg-muted rounded">
                    <p className="text-sm font-medium">Adoption Timeline</p>
                    <p className="text-sm text-muted-foreground">{data.adoptionTimeline}</p>
                  </div>
                )}
                
                {data.maturityStage && (
                  <div className="mt-3 p-3 bg-muted rounded">
                    <p className="text-sm font-medium">Maturity Stage</p>
                    <p className="text-sm text-muted-foreground">{data.maturityStage}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Geographic Adoption */}
            {geographicData.length > 0 && (
              <Card data-testid="card-geographic-adoption">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Globe className="w-5 h-5 text-primary" />
                    <span>Geographic Adoption</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={geographicData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={60}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {geographicData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={`hsl(${index * 90}, 70%, 50%)`} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Ecosystem Players */}
            {data.ecosystem && (
              <Card data-testid="card-ecosystem">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Users className="w-5 h-5 text-primary" />
                    <span>Ecosystem Players</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {data.ecosystem.majorPlayers && (
                    <div>
                      <h4 className="font-semibold mb-2">Major Players</h4>
                      <div className="flex flex-wrap gap-1">
                        {data.ecosystem.majorPlayers.map((player: string, index: number) => (
                          <Badge key={index} variant="default" className="text-xs">{player}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {data.ecosystem.startups && (
                    <div>
                      <h4 className="font-semibold mb-2">Key Startups</h4>
                      <div className="flex flex-wrap gap-1">
                        {data.ecosystem.startups.map((startup: string, index: number) => (
                          <Badge key={index} variant="outline" className="text-xs">{startup}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Report Details */}
            <Card data-testid="card-report-details">
              <CardHeader>
                <CardTitle>Report Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Generated</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(report.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <BarChart3 className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Query</p>
                    <p className="text-xs text-muted-foreground">{report.query}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Appendix */}
            {data.appendix && (
              <Card data-testid="card-appendix">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BookOpen className="w-5 h-5 text-primary" />
                    <span>Appendix</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {data.appendix.sources && (
                    <div>
                      <h4 className="font-semibold mb-2 text-sm">Sources</h4>
                      <ul className="text-xs text-muted-foreground space-y-1">
                        {data.appendix.sources.map((source: string, index: number) => (
                          <li key={index}>• {source}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {data.appendix.relatedTechnologies && (
                    <div>
                      <h4 className="font-semibold mb-2 text-sm">Related Technologies</h4>
                      <div className="flex flex-wrap gap-1">
                        {data.appendix.relatedTechnologies.map((tech: string, index: number) => (
                          <Badge key={index} variant="outline" className="text-xs">{tech}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}