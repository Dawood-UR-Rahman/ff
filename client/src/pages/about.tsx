import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Card } from "@/components/ui/card";
import { Check, Shield, Zap, Globe } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

interface AboutPageContent {
  _id: string;
  slug: string;
  missionStatement: string;
  aboutDescription: string;
  coreValues: Array<{ icon: string; title: string; description: string }>;
  whatWeOfferItems: string[];
  howitWorksSteps: Array<{ number: number; title: string; description: string }>;
  privacyPoints: Array<{ title: string; description: string }>;
  faqItems: Array<{ question: string; answer: string }>;
  heroContent?: { title: string; subtitle: string; generateButtonText: string };
  updatedAt: Date;
}

const defaultValues: AboutPageContent = {
  _id: "",
  slug: "about",
  missionStatement: "TempMail is dedicated to empowering users with tools to protect their privacy online. In an era where email addresses are constantly harvested and misused by spammers and marketers, we believe everyone deserves a simple, free solution to keep their personal inbox clean and secure.",
  aboutDescription: "Our platform provides instant, disposable email addresses that you can use for online registrations, sign-ups, and services without exposing your personal email address to potential spam, data breaches, or unwanted marketing communications. We're committed to keeping TempMail free, fast, and easy to use for everyone around the world.",
  coreValues: [
    {
      icon: "Shield",
      title: "Privacy First",
      description: "Your privacy is our top priority. We don't store personal information or track your email usage."
    },
    {
      icon: "Zap",
      title: "Fast & Reliable",
      description: "Instant email generation and instant inbox access. No delays, no complications."
    },
    {
      icon: "Globe",
      title: "Globally Accessible",
      description: "Available worldwide with no registration required. Simply generate and use."
    }
  ],
  whatWeOfferItems: [
    "Temporary email addresses for protection against spam",
    "Disposable emails for one-time use accounts",
    "Anonymous email forwarding for added privacy",
    "No personal information required",
    "Free and unlimited email generation",
    "Automatic email cleanup and expiration"
  ],
  howitWorksSteps: [
    { number: 1, title: "Generate Email", description: "Click to generate a temporary email address instantly. No registration or sign-up required." },
    { number: 2, title: "Use Anywhere", description: "Use your temporary email for sign-ups, registrations, and any online service that requires an email." },
    { number: 3, title: "Receive & Read", description: "Emails sent to your temporary address appear instantly in your inbox. No spam, no tracking." },
    { number: 4, title: "Auto-Delete", description: "Your temporary email automatically expires after a set time. Your privacy is protected forever." }
  ],
  privacyPoints: [
    { title: "No Data Collection", description: "We don't store your personal information or track your email usage." },
    { title: "Automatic Expiration", description: "All temporary emails automatically expire and are deleted within the specified timeframe." },
    { title: "No Registration Required", description: "Generate emails instantly without providing any personal details." },
    { title: "SSL Encryption", description: "All communications are encrypted with SSL/TLS for your security." },
    { title: "No Ads or Tracking", description: "We respect your privacy and don't use intrusive tracking methods." }
  ],
  faqItems: [
    { question: "Is TempMail completely free?", answer: "Yes! TempMail is completely free to use. There are no hidden charges or premium features. Generate as many temporary emails as you need." },
    { question: "How long do temporary emails last?", answer: "Temporary emails typically expire within 10 minutes to several hours, depending on the email type you choose. This keeps your inbox clean and secure." },
    { question: "Can I extend the expiration time?", answer: "Yes, you can extend most temporary emails while they're still active. Check your email settings for extension options." },
    { question: "Is it legal to use TempMail?", answer: "TempMail is a legitimate privacy tool used by millions of people worldwide. It's legal to use for protecting your privacy. However, don't use it to bypass security measures or for illegal activities." }
  ],
  heroContent: {
    title: "About TempMail",
    subtitle: "Protecting your privacy, one temporary email at a time."
  },
  updatedAt: new Date()
};

const getIconComponent = (iconName: string) => {
  const icons: Record<string, any> = {
    Shield,
    Zap,
    Globe,
  };
  return icons[iconName] || Shield;
};

export default function About() {
  const { data: aboutContent, isLoading } = useQuery<AboutPageContent>({
    queryKey: ["/api/landing-page-content/about"],
    retry: 1,
  });

  const content = aboutContent || defaultValues;
  
  const coreValues = content.coreValues && content.coreValues.length > 0 ? content.coreValues : defaultValues.coreValues;
  const features = content.whatWeOfferItems && content.whatWeOfferItems.length > 0 ? content.whatWeOfferItems : defaultValues.whatWeOfferItems;
  const steps = content.howitWorksSteps && content.howitWorksSteps.length > 0 ? content.howitWorksSteps : defaultValues.howitWorksSteps;
  const privacyPoints = content.privacyPoints && content.privacyPoints.length > 0 ? content.privacyPoints : defaultValues.privacyPoints;
  const faqItems = content.faqItems && content.faqItems.length > 0 ? content.faqItems : defaultValues.faqItems;
  const heroContent = content.heroContent || defaultValues.heroContent;
  const missionStatement = content.missionStatement || defaultValues.missionStatement;
  const aboutDescription = content.aboutDescription || defaultValues.aboutDescription;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground py-16 md:py-24">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">{heroContent.title}</h1>
            <p className="text-lg md:text-xl text-primary-foreground/90">
              {heroContent.subtitle}
            </p>
          </div>
        </section>

        {/* Mission Section */}
        <section className="py-16 md:py-24">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold mb-8">Our Mission</h2>
            <p className="text-lg text-muted-foreground mb-6">
              {missionStatement}
            </p>
            <p className="text-lg text-muted-foreground mb-6">
              {aboutDescription}
            </p>
          </div>
        </section>

        {/* Values Section */}
        {coreValues.length > 0 && (
          <section className="py-16 md:py-24 bg-secondary/50">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="text-3xl font-bold mb-12">Our Core Values</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {coreValues.map((value) => {
                  const Icon = getIconComponent(value.icon);
                  return (
                    <Card key={value.title} className="p-6">
                      <Icon className="w-12 h-12 text-primary mb-4" />
                      <h3 className="text-xl font-semibold mb-3">{value.title}</h3>
                      <p className="text-muted-foreground">{value.description}</p>
                    </Card>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Features Section */}
        {features.length > 0 && (
          <section className="py-16 md:py-24">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="text-3xl font-bold mb-12">What We Offer</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {features.map((feature) => (
                  <div key={feature} className="flex items-start gap-4">
                    <Check className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                    <span className="text-lg text-muted-foreground">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* How It Works Section */}
        {steps.length > 0 && (
          <section className="py-16 md:py-24 bg-secondary/50">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="text-3xl font-bold mb-12">How It Works</h2>
              <div className="space-y-8">
                {steps.sort((a, b) => a.number - b.number).map((step) => (
                  <div key={step.number} className="flex gap-6">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg">
                        {step.number}
                      </div>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                      <p className="text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Privacy & Security Section */}
        {privacyPoints.length > 0 && (
          <section className="py-16 md:py-24">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="text-3xl font-bold mb-8">Privacy & Security</h2>
              <div className="space-y-6">
                <p className="text-lg text-muted-foreground">
                  Your privacy is sacred to us. Here's what you need to know:
                </p>
                <ul className="space-y-4">
                  {privacyPoints.map((point) => (
                    <li key={point.title} className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span className="text-muted-foreground">
                        <strong>{point.title}:</strong> {point.description}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* FAQ Section */}
        {faqItems.length > 0 && (
          <section className="py-16 md:py-24 bg-secondary/50">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="text-3xl font-bold mb-12">Frequently Asked Questions</h2>
              <div className="space-y-6">
                {faqItems.map((item) => (
                  <div key={item.question}>
                    <h3 className="text-xl font-semibold mb-2">{item.question}</h3>
                    <p className="text-muted-foreground">
                      {item.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
