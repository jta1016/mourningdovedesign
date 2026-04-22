import { createFileRoute } from "@tanstack/react-router";
import arrangement1 from "@/assets/arrangement-1.png";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Mourning Dove Design" },
      { name: "description", content: "Meet Carley Jamrozy, the floral designer behind Mourning Dove Design in Omaha, NE." },
      { property: "og:title", content: "About — Mourning Dove Design" },
      { property: "og:description", content: "Meet the designer behind the blooms." },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <main className="pt-24">
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="aspect-[3/4] overflow-hidden">
            <img
              src={arrangement1}
              alt="Blush roses and ranunculus by Mourning Dove Design"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <p className="font-body text-xs tracking-[0.3em] uppercase text-muted-foreground mb-4">
              About the Studio
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl italic text-foreground leading-snug mb-6">
              Carley Jamrozy
            </h1>
            <div className="space-y-4 font-body text-muted-foreground leading-relaxed">
              <p>
                Mourning Dove Design is a bespoke floral studio based in Omaha, Nebraska,
                founded on a love for the wild, the romantic, and the beautifully imperfect.
              </p>
              <p>
                Every arrangement is designed to feel organic and alive — drawing from seasonal
                blooms, unexpected textures, and a palette that honors the natural world. Whether
                it's a lush wedding installation or a simple bouquet for your table, each piece
                is made with quiet intention.
              </p>
              <p>
                The studio operates by appointment from our space at 1724 S 13th St, Omaha, NE 68108.
                We believe flowers should tell a story — yours.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-secondary/50 py-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-heading text-3xl italic text-foreground mb-4">The Approach</h2>
          <p className="font-body text-muted-foreground leading-relaxed">
            Seasonal. Textural. Intentional. Each design begins with what's beautiful right now —
            garden roses in summer, dahlias in autumn, hellebores in winter. No two arrangements
            are ever the same, and that's exactly the point.
          </p>
        </div>
      </section>
    </main>
  );
}