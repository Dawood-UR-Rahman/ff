import { Header } from "@/components/header";
import { useState, useEffect } from "react";
import { HeroSection } from "@/components/hero-section";
import { EmailGenerator } from "@/components/email-generator";
import { Inbox } from "@/components/inbox";
import { StatsSection } from "@/components/stats-section";
import { FeaturesSection } from "@/components/features-section";
import { FAQSection } from "@/components/faq-section";
import { BlogSection } from "@/components/blog-section";
import { Footer } from "@/components/footer";
import { AdDisplay } from "@/components/ad-display";
import { HowItWorksSection } from "@/components/how-it-works-section";
import { WhatIsSection } from "@/components/what-is-section";

export default function Home() {
  const [content, setContent] = useState<LandingPageContent | null>(null);
  const [loading, setLoading] = useState(true);

useEffect(() => {
  const con: LandingPageContent = {
    whatIsImage: "/emailgenerator.webp",
    howItWorksTitle: "",
    howItWorksDescription: "",
    howItWorksPoints: [    { icon: "Shield", title: "Generate Address", description: "Click the generate button to create a disposable email instantly." },
    { icon: "Mail", title: "Receive Emails", description: "Incoming messages appear in your inbox without revealing your real email." } as any,
    { icon: "Clock", title: "Auto Expiry", description: "Temporary addresses expire automatically after a short time." },],
    whatIsTitle: "",
    whatIsDescription: "",
    whatIsContent:"",
  };

  setContent(con);
  setLoading(false);
}, []);


  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">Loading...</div>
      </div>
    );
  }
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <EmailGenerator />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-8">
            <AdDisplay position="sidebar" className="hidden lg:block w-[160px] flex-shrink-0" />
            
            <div className="flex-1">
              <Inbox />
            </div>
            
            <AdDisplay position="sidebar" className="hidden lg:block w-[160px] flex-shrink-0" />
          </div>
        </div>
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <AdDisplay position="content" className="w-full" />
        </div>
        
        <StatsSection />
        <FeaturesSection />
        <HowItWorksSection title={content?.howItWorksTitle} description={content?.howItWorksDescription} points={content?.howItWorksPoints} />
        <WhatIsSection title={content?.whatIsTitle} description={content?.whatIsDescription} image={content?.whatIsImage} content={content?.whatIsContent} />
        <FAQSection />
        <BlogSection />
      </main>
      <Footer />
    </div>
  );
}
