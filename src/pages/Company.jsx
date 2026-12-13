import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";

import { StarBackground } from "@/components/StarBackground";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PixelOffice } from "@/components/PixelOffice";
import { employees, ventures } from "@/constants/company";

export default function Company() {
  const [selectedId, setSelectedId] = useState(employees[0].id);
  const selected = employees.find((employee) => employee.id === selectedId);

  useEffect(() => {
    window.scrollTo(0, 0);
    const previousTitle = document.title;
    document.title = "TonyPH Company — Tony Saromines";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-clip">
      <StarBackground />
      <Navbar />

      <main className="relative px-4 pt-32 pb-16">
        <div className="container mx-auto max-w-5xl">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Portfolio
          </Link>

          <header className="mt-8 max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              TonyPH Company
            </h1>
            <p className="mt-4 text-lg md:text-xl text-muted-foreground text-pretty">
              One developer, six AI employees and four products. The AI team
              prepares the work, and I approve what goes live.
            </p>
          </header>

          <section className="mt-12" aria-labelledby="team-heading">
            <h2 id="team-heading" className="text-2xl md:text-3xl font-bold">
              The office
            </h2>
            <p className="mt-2 mb-6 text-muted-foreground">
              Pick a desk to see what each AI employee does. The scene is an
              illustration, not a live feed.
            </p>

            <PixelOffice selectedId={selectedId} onSelect={setSelectedId} />

            <div
              aria-live="polite"
              className="sticky bottom-4 mt-4 rounded-lg border border-border bg-card p-4 sm:p-6 grid gap-2 sm:grid-cols-[10rem_1fr] sm:gap-8 shadow-lg"
            >
              <h3 className="text-xl font-semibold">{selected.role}</h3>
              <div className="space-y-2">
                <p>{selected.job}</p>
                <p className="text-muted-foreground">
                  Hands over: {selected.handsOver}
                </p>
              </div>
            </div>
          </section>

          <section className="mt-20" aria-labelledby="ventures-heading">
            <h2 id="ventures-heading" className="text-2xl md:text-3xl font-bold">
              What the company runs
            </h2>
            <ul className="mt-6 border-t border-border">
              {ventures.map((venture) => (
                <li
                  key={venture.name}
                  className="grid gap-3 border-b border-border py-6 md:grid-cols-[16rem_1fr] md:gap-8"
                >
                  <div>
                    <h3 className="text-xl font-semibold">{venture.name}</h3>
                    <p className="text-sm text-muted-foreground">{venture.kind}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">{venture.description}</p>
                    {(venture.url || venture.slug) && (
                      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-primary">
                        {venture.url && (
                          <a
                            href={venture.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Visit ${venture.name} (opens in a new tab)`}
                            className="inline-flex items-center gap-1.5 hover:underline"
                          >
                            Visit site
                            <ExternalLink size={14} aria-hidden="true" />
                          </a>
                        )}
                        {venture.slug && (
                          <Link
                            to={`/projects/${venture.slug}`}
                            aria-label={`${venture.name} case study`}
                            className="inline-flex items-center gap-1 hover:underline"
                          >
                            Case study
                            <ArrowRight size={14} aria-hidden="true" />
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-20" aria-labelledby="rules-heading">
            <h2 id="rules-heading" className="text-2xl md:text-3xl font-bold">
              What AI does not decide here
            </h2>
            <p className="mt-4 max-w-3xl text-muted-foreground leading-relaxed">
              These products hold people's bookings, orders and savings. The AI
              employees do not release code, approve payments or loans, or
              message members. Those decisions stay with a person.
            </p>
            <a
              href="/#contact"
              className="cosmic-button mt-8 w-fit inline-flex items-center gap-2"
            >
              Get in touch
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
