import { createFileRoute } from "@tanstack/react-router";
import arrangement1 from "@/assets/arrangement-1.png";
import arrangement2 from "@/assets/arrangement-2.png";
import arrangement3 from "@/assets/arrangement-3.png";
import arrangement5 from "@/assets/arrangement-5.png";
import arrangement6 from "@/assets/arrangement-6.png";
import arrangement7 from "@/assets/arrangement-7.png";
import logo from "@/assets/logo.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mourning Dove Design — Bespoke Floral Studio in Omaha" },
      { name: "description", content: "Bespoke floral arrangements by Carley Jamrozy. Intimate, elegant designs for weddings, events, and everyday beauty in Omaha, NE." },
      { property: "og:title", content: "Mourning Dove Design — Bespoke Floral Studio" },
      { property: "og:description", content: "Intimate, elegant floral design in Omaha, NE." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main>
      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={arrangement6}
            alt="Floral arrangement with dahlias and autumn foliage"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-foreground/30" />
        </div>
        <div className="relative z-10 text-center px-6 max-w-3xl">
          <img src={logo} alt="Mourning Dove Design logo" className="h-16 w-16 mx-auto mb-6 invert opacity-90" />
          <p className="font-body text-sm tracking-[0.3em] uppercase text-background/80 mb-4">
            Bespoke Floral Studio
          </p>
          <h1 className="font-heading text-5xl sm:text-7xl md:text-8xl text-background leading-[0.95] mb-6">
            Mourning Dove
            <br />
            <em>Design</em>
          </h1>
          <p className="font-body text-base text-background/80 max-w-md mx-auto leading-relaxed">
            Intimate, elegant floral design crafted with intention for life's most meaningful moments.
          </p>
        </div>
      </section>

      {/* Intro */}
      <section className="py-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <p className="font-body text-xs tracking-[0.3em] uppercase text-muted-foreground mb-6">
            Omaha, Nebraska
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl italic text-foreground leading-snug mb-6">
            Flowers arranged with care, designed to feel effortless and alive.
          </h2>
          <p className="font-body text-muted-foreground leading-relaxed">
            Each arrangement is a thoughtful composition — seasonal, textured, and
            entirely unique. Whether for a wedding, an intimate dinner, or a quiet
            moment at home, every stem is placed with purpose.
          </p>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="px-6 pb-24">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { src: arrangement1, alt: "Blush roses and dark ranunculus arrangement" },
              { src: arrangement2, alt: "Vibrant coral roses with snapdragons" },
              { src: arrangement3, alt: "Colorful bouquet with orange ranunculus" },
              { src: arrangement5, alt: "Coral spray roses with banksia" },
              { src: arrangement7, alt: "Antique roses with hydrangea in urn" },
              { src: arrangement6, alt: "Wild autumn arrangement with dahlias" },
            ].map((img, i) => (
              <div key={i} className="aspect-[4/5] overflow-hidden group">
                <img
                  src={img.src}
                  alt={img.alt}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-secondary/50 py-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-heading text-3xl sm:text-4xl italic text-foreground mb-4">
            Let's create something beautiful
          </h2>
          <p className="font-body text-muted-foreground mb-8 leading-relaxed">
            By appointment only. Reach out to discuss your vision.
          </p>
          <a
            href="mailto:mourningdovecj@gmail.com"
            className="inline-block font-body text-sm tracking-[0.15em] uppercase border border-foreground text-foreground px-8 py-3 hover:bg-foreground hover:text-background transition-colors"
          >
            Get in Touch
          </a>
        </div>
      </section>
    </main>
  );
}
