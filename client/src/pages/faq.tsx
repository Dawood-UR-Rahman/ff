import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Card } from "@/components/ui/card";
import { ChevronDown } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";

interface FAQPageContent {
  _id?: string;
  slug: string;
  heading: string;
  subheading: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  faqItems: Array<{ question: string; answer: string }>;
  updatedAt?: Date;
}

const defaultValues: FAQPageContent = {
  slug: "faq",
  heading: "Frequently Asked Questions",
  subheading: "Find answers to common questions",
  description: "Get instant answers to frequently asked questions about our service",
  metaTitle: "FAQ - Frequently Asked Questions | TempMail",
  metaDescription: "Find answers to frequently asked questions about temporary email addresses and our service",
  faqItems: [
    {
      question: "What is a temporary email address?",
      answer: "A temporary email address is a short-lived, disposable email that you can use to receive emails without exposing your personal email address. It's perfect for signing up for services, newsletters, and online accounts where you don't want to share your real email."
    },
    {
      question: "Is TempMail completely free?",
      answer: "Yes! TempMail is completely free to use. There are no hidden charges, premium features, or paid tiers. Generate as many temporary emails as you need for unlimited access."
    },
    {
      question: "How long do temporary emails last?",
      answer: "Temporary emails typically last from 10 minutes to several hours, depending on the email type you choose. You can view the exact expiration time for each email address in your inbox. Standard temporary emails expire in 1 hour, while extended emails can last up to 24 hours."
    },
    {
      question: "Do I need to register or create an account?",
      answer: "No registration required! You can generate a temporary email address instantly without providing any personal information. Your privacy is our priority, and we don't collect unnecessary data."
    },
    {
      question: "Can I extend the expiration time of my temporary email?",
      answer: "Yes, you can extend most temporary emails while they're still active. Simply click the extend button in your inbox to add more time before the email expires. This helps ensure you don't miss important messages."
    },
    {
      question: "Is it safe to use TempMail?",
      answer: "Yes, TempMail is safe and secure. All communications are encrypted with SSL/TLS technology. We don't store your personal information, don't track your activities, and all temporary emails are automatically deleted after expiration."
    },
    {
      question: "Can I receive attachments in temporary emails?",
      answer: "Yes! TempMail supports email attachments. You can receive files, documents, images, and other attachments just as you would with a regular email address. However, please note that attachment size limits apply."
    },
    {
      question: "Is it legal to use TempMail?",
      answer: "Yes, TempMail is completely legal. It's a legitimate privacy tool used by millions of people worldwide to protect their privacy online. However, don't use it to bypass security measures or for illegal activities like fraud or scams."
    },
    {
      question: "Can I use the same temporary email address twice?",
      answer: "Each temporary email address is unique and expires after a set time. Once it expires, you cannot reuse the same address. However, you can generate a new temporary email address whenever you need one."
    },
    {
      question: "Do you store or sell my email data?",
      answer: "Absolutely not. We prioritize your privacy completely. We don't store personal information, we don't track your email usage, and we never sell or share your data with third parties. Your privacy is protected."
    }
  ]
};

export default function FAQ() {
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());
  const [metaUpdated, setMetaUpdated] = useState(false);

  const { data: faqContent, isLoading } = useQuery<FAQPageContent>({
    queryKey: ["/api/faq-page-content"],
    retry: 1,
  });

  const content = faqContent || defaultValues;

  // Update meta tags
  useEffect(() => {
    document.title = content.metaTitle;
    
    // Update or create meta description tag
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.setAttribute('name', 'description');
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute('content', content.metaDescription);

    // Update og:title
    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (!ogTitle) {
      ogTitle = document.createElement('meta');
      ogTitle.setAttribute('property', 'og:title');
      document.head.appendChild(ogTitle);
    }
    ogTitle.setAttribute('content', content.metaTitle);

    // Update og:description
    let ogDescription = document.querySelector('meta[property="og:description"]');
    if (!ogDescription) {
      ogDescription = document.createElement('meta');
      ogDescription.setAttribute('property', 'og:description');
      document.head.appendChild(ogDescription);
    }
    ogDescription.setAttribute('content', content.metaDescription);

    setMetaUpdated(true);
  }, [content.metaTitle, content.metaDescription]);

  const toggleItem = (index: number) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedItems(newExpanded);
  };

  const faqItems = content.faqItems && content.faqItems.length > 0 ? content.faqItems : defaultValues.faqItems;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground py-16 md:py-24">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">{content.heading}</h1>
            <p className="text-xl md:text-2xl text-primary-foreground/90 mb-4">
              {content.subheading}
            </p>
            <p className="text-lg text-primary-foreground/80">
              {content.description}
            </p>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-16 md:py-24">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="space-y-4">
              {faqItems.map((item, index) => (
                <Card
                  key={index}
                  className={`overflow-hidden transition-all duration-200 ${
                    expandedItems.has(index) ? "border-primary" : ""
                  }`}
                >
                  <button
                    onClick={() => toggleItem(index)}
                    aria-expanded={expandedItems.has(index)}
                    aria-controls={`faq-answer-${index}`}
                    id={`faq-question-${index}`}
                    className="w-full p-6 flex items-center justify-between hover:bg-secondary/50 transition-colors"
                  >
                    <h3 className="text-lg font-semibold text-left text-foreground max-w-2xl">
                      {item.question}
                    </h3>
                    <ChevronDown
                      className={`w-5 h-5 text-primary flex-shrink-0 transition-transform duration-200 ${
                        expandedItems.has(index) ? "transform rotate-180" : ""
                      }`}
                    />
                  </button>

                  {expandedItems.has(index) && (
                    <div id={`faq-answer-${index}`} className="px-6 pb-6 pt-3 border-t border-border bg-secondary/30" role="region" aria-labelledby={`faq-question-${index}`}>
                      <p className="text-muted-foreground leading-relaxed">
                        {item.answer}
                      </p>
                    </div>
                  )}
                </Card>
              ))}
            </div>

            {/* Additional Help Section */}
            <div className="mt-16 p-8 bg-secondary/50 rounded-lg border border-border">
              <h2 className="text-2xl font-semibold mb-4">Didn't find your answer?</h2>
              <p className="text-muted-foreground mb-6">
                If you couldn't find the answer you're looking for, please reach out to our support team. We're here to help!
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href="/contact"
                  className="inline-flex items-center justify-center px-6 py-2 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Contact Us
                </a>
                <a
                  href="/"
                  className="inline-flex items-center justify-center px-6 py-2 border border-primary text-primary font-medium rounded-lg hover:bg-primary/10 transition-colors"
                >
                  Back to Home
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
