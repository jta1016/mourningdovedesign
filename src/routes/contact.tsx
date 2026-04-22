import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Mourning Dove Design" },
      { name: "description", content: "Get in touch with Mourning Dove Design for bespoke floral arrangements in Omaha, NE." },
      { property: "og:title", content: "Contact — Mourning Dove Design" },
      { property: "og:description", content: "Reach out to discuss your floral vision." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <main className="pt-24">
      <section className="py-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <p className="font-body text-xs tracking-[0.3em] uppercase text-muted-foreground mb-4">
            Get in Touch
          </p>
          <h1 className="font-heading text-4xl sm:text-5xl italic text-foreground leading-snug mb-8">
            Let's work together
          </h1>
          <p className="font-body text-muted-foreground leading-relaxed mb-12">
            Whether you're planning a wedding, hosting an intimate gathering, or simply
            want to bring beauty into your everyday — I'd love to hear from you.
          </p>

          <div className="space-y-8">
            <div>
              <p className="font-body text-xs tracking-[0.3em] uppercase text-muted-foreground mb-2">Email</p>
              <a
                href="mailto:mourningdovecj@gmail.com"
                className="font-heading text-xl text-foreground hover:text-primary transition-colors"
              >
                mourningdovecj@gmail.com
              </a>
            </div>

            <div>
              <p className="font-body text-xs tracking-[0.3em] uppercase text-muted-foreground mb-2">Instagram</p>
              <a
                href="https://instagram.com/mourningdovedesign"
                target="_blank"
                rel="noopener noreferrer"
                className="font-heading text-xl text-foreground hover:text-primary transition-colors"
              >
                @mourningdovedesign
              </a>
            </div>

            <div>
              <p className="font-body text-xs tracking-[0.3em] uppercase text-muted-foreground mb-2">Studio</p>
              <p className="font-heading text-xl text-foreground">
                1724 S 13th St
                <br />
                Omaha, NE 68108
              </p>
              <p className="font-body text-sm text-muted-foreground mt-1">By appointment only</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}