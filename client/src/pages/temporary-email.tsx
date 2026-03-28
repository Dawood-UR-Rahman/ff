import { useState, useEffect } from "react";
import { Header } from "@/components/header";
import { HeroSection } from "@/components/hero-section";
import { EmailGenerator } from "@/components/email-generator";
import { Inbox } from "@/components/inbox";
import { StatsSection } from "@/components/stats-section";
import { FeaturesSection } from "@/components/features-section";
import { FAQSection } from "@/components/faq-section";
import { HowItWorksSection } from "@/components/how-it-works-section";
import { WhatIsSection } from "@/components/what-is-section";
import { BlogSection } from "@/components/blog-section";
import { Footer } from "@/components/footer";
import { AdDisplay } from "@/components/ad-display";
import { LandingPageContent } from "@shared/schema";

export default function TemporaryEmail() {
  const [content, setContent] = useState<LandingPageContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [content2, setContent2] = useState<LandingPageContent | null>(null);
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

  setContent2(con);
}, []);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await fetch("/api/landing-page-content/temporary-email");
        if (response.ok) {
          const data = await response.json();
          setContent(data);
        }
      } catch (error) {
        console.error("Failed to fetch content:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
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
        <HeroSection
          title={content?.heroContent?.title}
          subtitle={content?.heroContent?.subtitle}
          generateButtonText={content?.heroContent?.generateButtonText}
        />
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
        
        <StatsSection
          emailsCreatedLabel={content?.statsContent?.emailsCreatedLabel}
          messagesReceivedLabel={content?.statsContent?.messagesReceivedLabel}
          activeUsersLabel={content?.statsContent?.activeUsersLabel}
          uptimeLabel={content?.statsContent?.uptimeLabel}
        />
        <FeaturesSection features={content?.featuresContent} />
        <HowItWorksSection title={content2?.howItWorksTitle} description={content2?.howItWorksDescription} points={content2?.howItWorksPoints} />
        <WhatIsSection title={content2?.whatIsTitle} description={content2?.whatIsDescription} image={content2?.whatIsImage} content={content2?.whatIsContent} />
        <FAQSection faqs={content?.faqItems} />
        <BlogSection />
      </main>
      <Footer />
    </div>
  );
}