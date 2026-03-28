export function WhatIsSection({ title, description, image, content }: { title?: string; description?: string; image?: string; content?: string }) {
  // Provide hard-coded fallback so the section always shows with sample content
  const defaultTitle = title || "What is a Temporary Email?";
  const defaultDescription = description || "Temporary (disposable) email addresses let you receive email without exposing your real inbox.";
  const defaultContent = content || "Temporary emails are disposable addresses you can use to sign up for services or receive one-time messages. They help protect your privacy by keeping your personal email address private. Messages are visible in the temporary inbox and are deleted after a short time.";
  const defaultImage = image || "/assets/temp-email-illustration.png";

  return (
    <section className="py-16 md:py-24 [contain:layout]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <img
              src={defaultImage}
              alt={defaultTitle}
              width={584}
              height={392}
              loading="lazy"
              decoding="async"
              className="w-full h-auto rounded-lg shadow"
            />
          </div>

          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">{defaultTitle}</h2>
            {defaultDescription && <p className="text-lg text-muted-foreground mb-6">{defaultDescription}</p>}
            {defaultContent && <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-line">{defaultContent}</div>}
          </div>
        </div>
      </div>
    </section>
  );
}
