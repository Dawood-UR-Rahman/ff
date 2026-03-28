import { Card } from "@/components/ui/card";
import { Shield, Zap, Globe, Clock, Lock, Infinity, Mail } from "lucide-react";

interface Point {
  icon?: string;
  title?: string;
  description?: string;
}

interface Props {
  title?: string;
  description?: string;
  points?: Point[];
}

const iconMap: Record<string, JSX.Element> = {
  Shield: <Shield className="h-8 w-8 text-primary" />,
  Zap: <Zap className="h-8 w-8 text-primary" />,
  Globe: <Globe className="h-8 w-8 text-primary" />,
  Clock: <Clock className="h-8 w-8 text-primary" />,
  Lock: <Lock className="h-8 w-8 text-primary" />,
  Infinity: <Infinity className="h-8 w-8 text-primary" />,
  Mail: <Mail className="h-8 w-8 text-primary" />,
};

export function HowItWorksSection({ title = "How It Works", description, points = [] }: Props) {
  // Provide a small set of hard-coded fallback points so section always displays
  const defaultPoints: Point[] = [
    { icon: "Shield", title: "Generate Address", description: "Click the generate button to create a disposable email instantly." },
    { icon: "Mail", title: "Receive Emails", description: "Incoming messages appear in your inbox without revealing your real email." } as any,
    { icon: "Clock", title: "Auto Expiry", description: "Temporary addresses expire automatically after a short time." },
  ];

  const renderPoints = (points && points.length > 0) ? points : defaultPoints;

  return (
    <section className="py-16 md:py-24 bg-muted/5 [contain:layout]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
          { (description || true) && <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{description || "A short, simple explanation of how temporary email works."}</p> }
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {renderPoints.map((p, i) => (
            <Card key={i} className="p-6">
              <div className="mb-4">{(p.icon && iconMap[p.icon]) || <Shield className="h-8 w-8 text-primary" />}</div>
              <h3 className="text-xl font-semibold mb-2">{p.title}</h3>
              <p className="text-muted-foreground">{p.description}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
