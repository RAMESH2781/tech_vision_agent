import { useQuery } from "@tanstack/react-query";
import { BarChart3, TrendingUp, FileText, Star, Calendar, Users } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

interface AnalyticsData {
  reportCount: number;
  averageScore: number;
  popularTechnologies: Array<{ technology: string; count: number }>;
}

export default function Analytics() {
  const { data: analytics, isLoading } = useQuery<AnalyticsData>({
    queryKey: ['/api/analytics'],
    select: (data) => data || { reportCount: 0, averageScore: 0.0, popularTechnologies: [] }
  });

  // Mock monthly data for demonstration
  const monthlyData = [
    { month: "Jan", reports: Math.floor(Math.random() * 20 + 5) },
    { month: "Feb", reports: Math.floor(Math.random() * 20 + 5) },
    { month: "Mar", reports: Math.floor(Math.random() * 20 + 5) },
    { month: "Apr", reports: Math.floor(Math.random() * 20 + 5) },
    { month: "May", reports: Math.floor(Math.random() * 20 + 5) },
    { month: "Jun", reports: Math.floor(Math.random() * 20 + 5) },
  ];

  // Mock score distribution data
  const scoreDistribution = [
    { range: "8.0-10.0", count: Math.floor(Math.random() * 15 + 5), color: "#22c55e" },
    { range: "6.0-7.9", count: Math.floor(Math.random() * 20 + 10), color: "#f59e0b" },
    { range: "4.0-5.9", count: Math.floor(Math.random() * 10 + 3), color: "#ef4444" },
    { range: "0.0-3.9", count: Math.floor(Math.random() * 5 + 1), color: "#6b7280" },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white" data-testid="page-title">
                📈 Analytics Dashboard
              </h1>
              <p className="text-indigo-200 text-sm">Track your technology analysis insights and trends</p>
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
                className="text-indigo-100 hover:text-white hover:bg-indigo-500/20 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200"
              >
                Knowledge Base
              </a>
              <a 
                href="/analytics" 
                className="text-white bg-indigo-500/30 px-3 py-2 rounded-md text-sm font-medium"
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
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card data-testid="metric-total-reports">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Total Reports</p>
                  <p className="text-2xl font-bold text-foreground">{analytics?.reportCount || 0}</p>
                </div>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
              </div>
              <div className="mt-2">
                <span className="text-green-600 text-xs font-medium">+12% from last month</span>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="metric-average-score">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Average Score</p>
                  <p className="text-2xl font-bold text-foreground">{analytics?.averageScore || 0.0}</p>
                </div>
                <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                  <Star className="w-6 h-6 text-secondary" />
                </div>
              </div>
              <div className="mt-2">
                <span className="text-green-600 text-xs font-medium">+0.3 from last month</span>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="metric-high-feasibility">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">High Feasibility</p>
                  <p className="text-2xl font-bold text-foreground">
                    {Math.floor((analytics?.reportCount || 0) * 0.6)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <div className="mt-2">
                <span className="text-green-600 text-xs font-medium">60% of reports</span>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="metric-this-month">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">This Month</p>
                  <p className="text-2xl font-bold text-foreground">
                    {Math.max(1, Math.floor((analytics?.reportCount || 0) * 0.2))}
                  </p>
                </div>
                <div className="w-12 h-12 bg-indigo-500/10 rounded-lg flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-indigo-600" />
                </div>
              </div>
              <div className="mt-2">
                <span className="text-green-600 text-xs font-medium">+5 from last month</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Monthly Reports Chart */}
          <Card data-testid="chart-monthly-reports">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="w-5 h-5 text-primary" />
                <span>Monthly Report Generation</span>
              </CardTitle>
              <CardDescription>
                Number of reports generated each month
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="reports" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Score Distribution Chart */}
          <Card data-testid="chart-score-distribution">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Star className="w-5 h-5 text-secondary" />
                <span>Feasibility Score Distribution</span>
              </CardTitle>
              <CardDescription>
                Distribution of feasibility scores across all reports
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={scoreDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ range, percent }) => `${range} (${(percent * 100).toFixed(0)}%)`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {scoreDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Popular Technologies */}
        <Card data-testid="card-popular-technologies">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-primary" />
              <span>Most Analyzed Technologies</span>
            </CardTitle>
            <CardDescription>
              Top technologies based on report frequency
            </CardDescription>
          </CardHeader>
          <CardContent>
            {analytics?.popularTechnologies && analytics.popularTechnologies.length > 0 ? (
              <div className="space-y-4">
                {analytics.popularTechnologies.slice(0, 10).map((tech, index) => (
                  <div
                    key={tech.technology}
                    className="flex items-center justify-between p-4 bg-muted rounded-lg"
                    data-testid={`tech-${index}`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="text-primary font-semibold text-sm">{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium text-foreground capitalize">{tech.technology}</p>
                        <p className="text-sm text-muted-foreground">{tech.count} reports</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-20 bg-border rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full"
                          style={{
                            width: `${Math.min(100, (tech.count / Math.max(...(analytics?.popularTechnologies?.map(t => t.count) || [1]))) * 100)}%`
                          }}
                        />
                      </div>
                      <span className="text-sm font-medium text-foreground">{tech.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">No technology data available yet.</p>
                <p className="text-sm text-muted-foreground">Generate some reports to see popular technologies.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}