import { useState } from "react";
import { Search, Zap, Database, BarChart3, Heart, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: analytics } = useQuery({
    queryKey: ['/api/analytics'],
    select: (data) => data || { reportCount: 0, averageScore: 0.0 }
  });

  const generateReportMutation = useMutation({
    mutationFn: async (query: string) => {
      const response = await apiRequest('POST', '/api/reports/generate', { query });
      return await response.json();
    },
    onSuccess: (report) => {
      toast({
        title: "Report Generated Successfully",
        description: "Redirecting to your tech vision report...",
      });
      setLocation(`/report/${report.id}`);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to generate report. Please try again.",
        variant: "destructive",
      });
      console.error('Error generating report:', error);
    }
  });

  const quickExamples = [
    {
      title: "Quantum Computing",
      subtitle: "Next-gen processing",
      icon: Database,
      query: "Quantum Computing Applications in Financial Services",
    },
    {
      title: "AI in Healthcare",
      subtitle: "Medical innovation",
      icon: Heart,
      query: "AI-powered Diagnostic Tools for Early Disease Detection",
    },
    {
      title: "Sustainable Energy",
      subtitle: "Clean technology",
      icon: Zap,
      query: "Next-Generation Solar Panel Technology and Grid Integration",
    },
  ];

  const features = [
    {
      icon: Database,
      title: "Multi-Source Analysis",
      description: "Comprehensive insights from research papers, news articles, patents, and industry reports.",
      color: "primary",
    },
    {
      icon: BarChart3,
      title: "Strategic Insights",
      description: "Feasibility assessments, market potential analysis, and actionable recommendations.",
      color: "secondary",
    },
    {
      icon: Zap,
      title: "Real-Time Results",
      description: "Instant analysis powered by AI with live data and up-to-date market intelligence.",
      color: "green",
    },
  ];

  const handleQuickExample = (query: string) => {
    setSearchQuery(query);
  };

  const handleGenerateReport = () => {
    if (!searchQuery.trim()) {
      toast({
        title: "Query Required",
        description: "Please enter a technology query to generate a report.",
        variant: "destructive",
      });
      return;
    }
    generateReportMutation.mutate(searchQuery.trim());
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation */}
      <nav className="bg-gradient-to-r from-indigo-600 to-indigo-700 shadow-sm border-b border-indigo-800/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo Section */}
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                <div className="flex items-center space-x-2" data-testid="logo">
                  <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                    <Zap className="w-5 h-5 text-indigo-600" />
                  </div>
                  <span className="text-white font-semibold text-lg">TechVision</span>
                </div>
              </div>
            </div>

            {/* Navigation Items */}
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                <a 
                  href="/" 
                  className="text-white bg-indigo-500/30 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200"
                  data-testid="nav-technology-search"
                >
                  Technology Search
                </a>
                <a 
                  href="/knowledge-base" 
                  className="text-indigo-100 hover:text-white hover:bg-indigo-500/20 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200"
                  data-testid="nav-knowledge-base"
                >
                  Knowledge Base
                </a>
                <a 
                  href="/analytics" 
                  className="text-indigo-100 hover:text-white hover:bg-indigo-500/20 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200"
                  data-testid="nav-analytics"
                >
                  Analytics
                </a>
                <a 
                  href="/settings" 
                  className="text-indigo-100 hover:text-white hover:bg-indigo-500/20 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200"
                  data-testid="nav-settings"
                >
                  Settings
                </a>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="flex items-center space-x-4">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2" data-testid="stats-reports">
                <div className="text-indigo-100 text-xs font-medium">Reports Generated</div>
                <div className="text-white text-lg font-semibold">{analytics?.reportCount || 0}</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2" data-testid="stats-score">
                <div className="text-indigo-100 text-xs font-medium">Avg Score</div>
                <div className="text-white text-lg font-semibold">{analytics?.averageScore || 0.0}</div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Dashboard */}
      <main className="bg-muted min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-foreground mb-4 tracking-tight" data-testid="main-heading">
              Technology Analysis Query
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed" data-testid="main-subtitle">
              Enter any technology or innovation to generate insights, feasibility scores, and recommendations.
            </p>
          </div>

          {/* Search Section */}
          <div className="max-w-2xl mx-auto mb-12">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-muted-foreground" />
              </div>
              <Input
                type="text"
                placeholder="e.g., Quantum Computing, AI Healthcare, Sustainable Energy..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 text-lg border border-border rounded-xl shadow-lg bg-card text-card-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-300 hover:shadow-xl"
                data-testid="input-search"
              />
            </div>
          </div>

          {/* Quick Examples */}
          <div className="max-w-4xl mx-auto mb-16">
            <div className="text-center mb-6">
              <p className="text-sm font-medium text-muted-foreground">Quick Examples</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {quickExamples.map((example, index) => {
                const Icon = example.icon;
                return (
                  <button
                    key={index}
                    onClick={() => handleQuickExample(example.query)}
                    className="bg-card hover:bg-accent text-card-foreground border border-border rounded-lg p-4 shadow-md hover:shadow-lg transform hover:-translate-y-1 transition-all duration-300 text-left group"
                    data-testid={`card-example-${index}`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="flex-shrink-0">
                        <div className={`w-8 h-8 ${index === 0 ? 'bg-primary/10' : index === 1 ? 'bg-secondary/10' : 'bg-green-500/10'} rounded-full flex items-center justify-center ${index === 0 ? 'group-hover:bg-primary/20' : index === 1 ? 'group-hover:bg-secondary/20' : 'group-hover:bg-green-500/20'} transition-colors`}>
                          <Icon className={`w-4 h-4 ${index === 0 ? 'text-primary' : index === 1 ? 'text-secondary' : 'text-green-600'}`} />
                        </div>
                      </div>
                      <div>
                        <p className="font-medium text-sm">{example.title}</p>
                        <p className="text-xs text-muted-foreground">{example.subtitle}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary CTA Button */}
          <div className="text-center mb-16">
            <div className="relative inline-block">
              <Button
                onClick={handleGenerateReport}
                disabled={generateReportMutation.isPending}
                className="relative radar-pulse bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-primary-foreground font-semibold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 text-lg min-w-[320px] disabled:opacity-70 disabled:cursor-not-allowed"
                data-testid="button-generate-report"
              >
                <div className="flex items-center justify-center space-x-3">
                  <Rocket className="w-6 h-6" />
                  <span>
                    {generateReportMutation.isPending ? 'Generating Report...' : 'Generate Tech Vision Report'}
                  </span>
                </div>
              </Button>
            </div>
          </div>

          {/* Feature Highlights */}
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                const colorClasses = {
                  primary: "bg-primary/10 group-hover:bg-primary/20 text-primary",
                  secondary: "bg-secondary/10 group-hover:bg-secondary/20 text-secondary",
                  green: "bg-green-500/10 group-hover:bg-green-500/20 text-green-600",
                };

                return (
                  <div
                    key={index}
                    className="bg-card rounded-xl p-6 shadow-lg hover:shadow-xl border border-border transform hover:-translate-y-2 transition-all duration-300 group"
                    data-testid={`card-feature-${index}`}
                  >
                    <div className="flex items-start space-x-4">
                      <div className="flex-shrink-0">
                        <div className={`w-12 h-12 ${colorClasses[feature.color as keyof typeof colorClasses]} rounded-lg flex items-center justify-center transition-colors`}>
                          <Icon className="w-6 h-6" />
                        </div>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-card-foreground mb-2">{feature.title}</h3>
                        <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
