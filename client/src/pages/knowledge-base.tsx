import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Calendar, Star, Trash2, Eye, FileText, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";

interface Report {
  id: string;
  title: string;
  query: string;
  executiveSummary: string;
  feasibilityScore: string;
  createdAt: string;
}

export default function KnowledgeBase() {
  const [searchQuery, setSearchQuery] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: reports = [], isLoading } = useQuery<Report[]>({
    queryKey: ['/api/reports']
  });

  const deleteReportMutation = useMutation({
    mutationFn: async (reportId: string) => {
      const response = await apiRequest('DELETE', `/api/reports/${reportId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reports'] });
      toast({
        title: "Report Deleted",
        description: "The report has been successfully removed.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete report. Please try again.",
        variant: "destructive",
      });
    }
  });

  const filteredReports = reports.filter(report =>
    report.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    report.query.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getFeasibilityBadge = (score: string) => {
    const numScore = parseFloat(score);
    if (numScore >= 8) return { variant: "default" as const, text: "High" };
    if (numScore >= 6) return { variant: "secondary" as const, text: "Medium" };
    return { variant: "destructive" as const, text: "Low" };
  };

  const handleViewReport = (reportId: string) => {
    setLocation(`/report/${reportId}`);
  };

  const handleDeleteReport = (reportId: string, reportTitle: string) => {
    if (confirm(`Are you sure you want to delete "${reportTitle}"? This action cannot be undone.`)) {
      deleteReportMutation.mutate(reportId);
    }
  };

  return (
    <div className="min-h-screen bg-muted">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white" data-testid="page-title">
                📚 Knowledge Base
              </h1>
              <p className="text-indigo-200 text-sm">Browse and manage your technology analysis reports</p>
            </div>

            {/* Navigation */}
            <div className="flex items-baseline space-x-4">
              <a 
                href="/" 
                className="text-indigo-100 hover:text-white hover:bg-indigo-500/20 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200"
              >
                Technology Search
              </a>
              <a 
                href="/knowledge-base" 
                className="text-white bg-indigo-500/30 px-3 py-2 rounded-md text-sm font-medium"
              >
                Knowledge Base
              </a>
              <a 
                href="/analytics" 
                className="text-indigo-100 hover:text-white hover:bg-indigo-500/20 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200"
              >
                Analytics
              </a>
              <a 
                href="/settings" 
                className="text-indigo-100 hover:text-white hover:bg-indigo-500/20 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200"
              >
                Settings
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filters */}
        <div className="mb-8">
          <div className="relative max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-muted-foreground" />
            </div>
            <Input
              type="text"
              placeholder="Search reports..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search"
            />
          </div>
        </div>

        {/* Reports Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-3 bg-muted rounded"></div>
                    <div className="h-3 bg-muted rounded w-5/6"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No Reports Found</h3>
            <p className="text-muted-foreground mb-4">
              {reports.length === 0 
                ? "You haven't generated any reports yet." 
                : "No reports match your search criteria."
              }
            </p>
            {reports.length === 0 && (
              <Button onClick={() => setLocation('/')}>
                Generate Your First Report
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReports.map((report) => {
              const feasibilityBadge = getFeasibilityBadge(report.feasibilityScore);
              
              return (
                <Card 
                  key={report.id} 
                  className="hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
                  data-testid={`report-card-${report.id}`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg line-clamp-2 mb-2">
                          {report.title}
                        </CardTitle>
                        <CardDescription className="line-clamp-1">
                          {report.query}
                        </CardDescription>
                      </div>
                      <Badge variant={feasibilityBadge.variant} className="ml-2">
                        {feasibilityBadge.text}
                      </Badge>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="space-y-4">
                      <p className="text-sm text-muted-foreground line-clamp-3">
                        {report.executiveSummary}
                      </p>
                      
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-3 h-3" />
                          <span>
                            {new Date(report.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Star className="w-3 h-3" />
                          <span>{parseFloat(report.feasibilityScore).toFixed(1)}</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 pt-2">
                        <Button
                          size="sm"
                          onClick={() => handleViewReport(report.id)}
                          className="flex-1"
                          data-testid={`button-view-${report.id}`}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                        
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteReport(report.id, report.title)}
                          disabled={deleteReportMutation.isPending}
                          data-testid={`button-delete-${report.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Stats Summary */}
        {reports.length > 0 && (
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <FileText className="w-8 h-8 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground mb-1">
                  {reports.length}
                </div>
                <div className="text-sm text-muted-foreground">Total Reports</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <Star className="w-8 h-8 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground mb-1">
                  {reports.length > 0 
                    ? (reports.reduce((acc, r) => acc + parseFloat(r.feasibilityScore), 0) / reports.length).toFixed(1)
                    : '0.0'
                  }
                </div>
                <div className="text-sm text-muted-foreground">Average Score</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <TrendingUp className="w-8 h-8 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground mb-1">
                  {reports.filter(r => parseFloat(r.feasibilityScore) >= 8).length}
                </div>
                <div className="text-sm text-muted-foreground">High Feasibility</div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}