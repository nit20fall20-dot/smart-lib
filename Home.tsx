import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { BookOpen, BarChart3, MessageCircle, MapPin, Zap, Users, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  if (isAuthenticated) {
    navigate('/dashboard');
    return null;
  }

  const features = [
    {
      icon: BarChart3,
      title: 'Reading Analytics',
      description: 'Track your reading progress with beautiful charts and statistics',
    },
    {
      icon: MapPin,
      title: 'Smart Locator',
      description: 'Find any book instantly with our visual location system',
    },
    {
      icon: MessageCircle,
      title: 'AI Librarian',
      description: 'Get personalized book recommendations based on your preferences',
    },
    {
      icon: Zap,
      title: 'Scan & Issue',
      description: 'One-click book checkout with instant feedback',
    },
    {
      icon: Users,
      title: 'Social Reviews',
      description: 'Share ratings and comments with the community',
    },
    {
      icon: BookOpen,
      title: 'Trending Books',
      description: 'Discover what everyone is reading right now',
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="border-b border-border sticky top-0 z-50 bg-background/95 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-2xl">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white">📚</div>
            SmartLib
          </div>
          <Button size="lg" onClick={() => window.location.href = getLoginUrl()}>Login</Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 py-20 md:py-32">
        <div className="text-center space-y-6 animate-fade-in">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Your Digital Library Awaits
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Experience the future of library management with smart analytics, AI recommendations, and seamless book discovery
          </p>
          <div className="flex gap-4 justify-center pt-4">
            <Button size="lg" className="gap-2" onClick={() => window.location.href = getLoginUrl()}>
              Get Started <ArrowRight className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="lg">
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">Powerful Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={idx}
                className="p-6 bg-card border border-border rounded-lg hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-accent" />
                </div>
                <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <div className="bg-gradient-to-r from-blue-500/10 to-purple-600/10 border-2 border-blue-500/30 rounded-lg p-12 text-center space-y-6">
          <h2 className="text-3xl font-bold">Ready to Transform Your Reading?</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Join thousands of readers who are discovering books smarter with SmartLib
          </p>
          <Button size="lg" className="gap-2" onClick={() => window.location.href = getLoginUrl()}>
            Start Reading <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border mt-20 py-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-muted-foreground text-sm">
          <p>© 2026 Smart Digital Library Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
