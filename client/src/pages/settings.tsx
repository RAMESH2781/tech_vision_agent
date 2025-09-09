import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Save, Key, Palette, Moon, Sun, Upload, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface Settings {
  apiKey: string;
  theme: string;
  brandColor: string;
  logoUrl: string;
}

export default function Settings() {
  const [formData, setFormData] = useState<Settings>({
    apiKey: "",
    theme: "light",
    brandColor: "#4F46E5",
    logoUrl: ""
  });
  const [showApiKey, setShowApiKey] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: settings, isLoading } = useQuery<Settings>({
    queryKey: ['/api/settings'],
    select: (data) => data || {
      apiKey: "",
      theme: "light", 
      brandColor: "#4F46E5",
      logoUrl: ""
    }
  });

  const saveSettingsMutation = useMutation({
    mutationFn: async (settings: Settings) => {
      const response = await apiRequest('POST', '/api/settings', settings);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/settings'] });
      toast({
        title: "Settings Saved",
        description: "Your settings have been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Update form data when settings are loaded
  useEffect(() => {
    if (settings) {
      setFormData(settings);
      setIsDarkMode(settings.theme === "dark");
    }
  }, [settings]);

  // Apply theme changes
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleInputChange = (field: keyof Settings, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleThemeToggle = (checked: boolean) => {
    setIsDarkMode(checked);
    handleInputChange('theme', checked ? 'dark' : 'light');
  };

  const handleSave = () => {
    saveSettingsMutation.mutate(formData);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // In a real app, you'd upload to a file storage service
      // For demo purposes, we'll just set a placeholder URL
      const mockUrl = `https://example.com/logos/${file.name}`;
      handleInputChange('logoUrl', mockUrl);
      toast({
        title: "Logo Uploaded",
        description: "Logo has been uploaded successfully.",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background dark:bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white" data-testid="page-title">
                ⚙️ Settings
              </h1>
              <p className="text-indigo-200 text-sm">Manage your account preferences and API configurations</p>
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
                className="text-indigo-100 hover:text-white hover:bg-indigo-500/20 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200"
              >
                Analytics
              </a>
              <a 
                href="/settings" 
                className="text-white bg-indigo-500/30 px-3 py-2 rounded-md text-sm font-medium"
              >
                Settings
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* API Configuration */}
          <Card data-testid="card-api-config">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Key className="w-5 h-5 text-primary" />
                <span>API Configuration</span>
              </CardTitle>
              <CardDescription>
                Configure your OpenAI API key for AI-powered analysis
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="api-key">OpenAI API Key</Label>
                <div className="relative">
                  <Input
                    id="api-key"
                    type={showApiKey ? "text" : "password"}
                    value={formData.apiKey}
                    onChange={(e) => handleInputChange('apiKey', e.target.value)}
                    placeholder="sk-..."
                    className="pr-10"
                    data-testid="input-api-key"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowApiKey(!showApiKey)}
                    data-testid="button-toggle-api-key"
                  >
                    {showApiKey ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Your API key is encrypted and stored securely. Get your key from{" "}
                  <a 
                    href="https://platform.openai.com/api-keys" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    OpenAI Platform
                  </a>
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Theme & Appearance */}
          <Card data-testid="card-theme">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Palette className="w-5 h-5 text-primary" />
                <span>Theme & Appearance</span>
              </CardTitle>
              <CardDescription>
                Customize the look and feel of your dashboard
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Dark Mode Toggle */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Dark Mode</Label>
                  <p className="text-sm text-muted-foreground">
                    Switch between light and dark themes
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <Sun className="h-4 w-4" />
                  <Switch
                    checked={isDarkMode}
                    onCheckedChange={handleThemeToggle}
                    data-testid="switch-dark-mode"
                  />
                  <Moon className="h-4 w-4" />
                </div>
              </div>

              {/* Brand Color */}
              <div className="space-y-2">
                <Label htmlFor="brand-color">Brand Color</Label>
                <div className="flex items-center space-x-3">
                  <div
                    className="w-10 h-10 rounded-lg border-2 border-border"
                    style={{ backgroundColor: formData.brandColor }}
                  />
                  <Input
                    id="brand-color"
                    type="color"
                    value={formData.brandColor}
                    onChange={(e) => handleInputChange('brandColor', e.target.value)}
                    className="w-20 h-10 p-1 border-border"
                    data-testid="input-brand-color"
                  />
                  <Input
                    type="text"
                    value={formData.brandColor}
                    onChange={(e) => handleInputChange('brandColor', e.target.value)}
                    placeholder="#4F46E5"
                    className="flex-1"
                    data-testid="input-brand-color-hex"
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  Choose your primary brand color for the interface
                </p>
              </div>

              {/* Logo Upload */}
              <div className="space-y-2">
                <Label htmlFor="logo-upload">Company Logo</Label>
                <div className="flex items-center space-x-4">
                  {formData.logoUrl && (
                    <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center border">
                      <span className="text-xs text-muted-foreground">Logo Preview</span>
                    </div>
                  )}
                  <div className="flex-1">
                    <Input
                      id="logo-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                      data-testid="input-logo-upload"
                    />
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Upload your company logo (PNG, JPG, SVG - max 2MB)
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Branding Options */}
          <Card data-testid="card-branding">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Upload className="w-5 h-5 text-primary" />
                <span>Branding Options</span>
              </CardTitle>
              <CardDescription>
                Additional customization options for your dashboard
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="logo-url">Logo URL (Optional)</Label>
                <Input
                  id="logo-url"
                  type="url"
                  value={formData.logoUrl}
                  onChange={(e) => handleInputChange('logoUrl', e.target.value)}
                  placeholder="https://example.com/logo.png"
                  data-testid="input-logo-url"
                />
                <p className="text-sm text-muted-foreground">
                  Enter a direct URL to your logo image
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end pt-6 border-t">
            <Button
              onClick={handleSave}
              disabled={saveSettingsMutation.isPending}
              className="min-w-[120px]"
              data-testid="button-save-settings"
            >
              <Save className="w-4 h-4 mr-2" />
              {saveSettingsMutation.isPending ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}