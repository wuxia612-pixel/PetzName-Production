import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { AdSenseScript } from "@/components/ads/AdSenseScript";
import { generatorDefaults, type SeoPage } from "@/lib/seo-pages";
import { GuideGenerator } from "@/components/landing/GuideGenerator";
import { absoluteUrl, site } from "@/lib/site";

export function NameLandingPage({ page, relatedPages }: { page: SeoPage; relatedPages: SeoPage[] }) {
  const faq = page.faq;
  const defaults = generatorDefaults(page);
  const allNames = page.groups.flatMap((group) => group.names);
  const updated = new Date(site.contentUpdated);
  const updatedLabel = updated.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: site.url },
          { "@type": "ListItem", position: 2, name: page.title, item: absoluteUrl(`/${page.slug}`) },
        ],
      },
      {
        "@type": "Article",
        headline: page.title,
        description: page.description,
        mainEntityOfPage: absoluteUrl(`/${page.slug}`),
        dateModified: site.contentUpdated,
        author: { "@type": "Organization", name: `${site.name} editorial team`, url: absoluteUrl("/about") },
        publisher: { "@type": "Organization", name: site.name },
      },
      {
        "@type": "ItemList",
        name: page.title,
        numberOfItems: allNames.length,
        itemListElement: allNames.map((idea, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: idea.name,
          description: idea.meaning,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map(([question, answer]) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ],
  };

  return (
    <>
      <AdSenseScript />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <header className="topnav">
        <Container className="nav-inner">
          <a className="brand" href="/">
            <span className="brand-mark" />
            PetzName
          </a>
          <nav aria-label="Primary navigation">
            <a href="#generator">Generate names</a>
            <a href="/dog-names">Dog names</a>
            <a href="/cat-names">Cat names</a>
            <a className="nav-info-link" href="/about">About</a>
            <a className="nav-info-link" href="/contact">Contact</a>
          </nav>
        </Container>
      </header>

      <main>
        <section className="seo-hero">
          <Container>
            <nav className="seo-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/#name-guides">Name guides</a></nav>
            <p className="eyebrow">{page.eyebrow}</p>
            <h1>{page.title}</h1>
            {page.intro.map((paragraph) => <p className="lead" key={paragraph}>{paragraph}</p>)}
            <p className="seo-byline">By the <a href="/about#editorial-standards">{site.name} editorial team</a> · Updated {updatedLabel}</p>
            <a className="button button--primary" href="#generator">Generate personal pet names</a>
          </Container>
        </section>

        <section className="section seo-examples" aria-labelledby="name-ideas">
          <Container>
            <SectionHeading
              eyebrow="NAME IDEAS"
              title={`${allNames.length} hand-picked ideas in ${page.groups.length} themes.`}
              lead="Every name below was chosen for this guide, with a note on where it comes from or why it fits."
            />
            <nav className="seo-toc" id="name-ideas" aria-label="Name themes on this page">
              {page.groups.map((group, index) => <a key={group.title} href={`#theme-${index + 1}`}>{group.title}</a>)}
            </nav>
            {page.groups.map((group, index) => (
              <section className="seo-group" id={`theme-${index + 1}`} key={group.title} aria-labelledby={`theme-${index + 1}-title`}>
                <h2 id={`theme-${index + 1}-title`}>{group.title}</h2>
                <p className="seo-group-intro">{group.intro}</p>
                <ol className="seo-name-list">
                  {group.names.map((idea) => (
                    <li className="seo-name-item" key={idea.name}>
                      <h3>{idea.name}</h3>
                      <p>{idea.meaning}</p>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </Container>
        </section>

        <section className="section seo-tips">
          <Container className="content-grid">
            <div>
              <p className="eyebrow">HOW TO CHOOSE</p>
              <h2>Advice for choosing {page.label.toLowerCase()}.</h2>
            </div>
            <div className="info-list">
              {page.tips.map((tip, index) => (
                <article className="info-row" key={tip.title}>
                  <span>0{index + 1}</span>
                  <div>
                    <strong>{tip.title}</strong>
                    <p>{tip.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </Container>
        </section>

        <section className="section seo-convert" aria-labelledby="personalize-title">
          <Container>
            <div className="seo-convert-card">
              <p className="eyebrow">PERSONALIZE IT</p>
              <h2 id="personalize-title">Still searching for the one?</h2>
              <p className="lead">Tell the generator about your pet and get six personalized names, each with a meaning. Save your favourites and share them for a family vote.</p>
            </div>
            <GuideGenerator initialPet={defaults.pet} initialStyles={defaults.styles} />
          </Container>
        </section>

        <section className="section seo-related">
          <Container>
            <SectionHeading eyebrow="KEEP EXPLORING" title="More pet name ideas to love." />
            <nav className="seo-link-grid" aria-label="Related pet naming pages">
              {relatedPages.map((related) => (
                <a key={related.slug} href={`/${related.slug}`}>
                  <strong>{related.label}</strong>
                  <span>{related.summary}</span>
                </a>
              ))}
            </nav>
          </Container>
        </section>

        <section className="section faq">
          <Container>
            <div className="faq-title">
              <p className="eyebrow">QUESTIONS, ANSWERED</p>
              <h2>Common questions about {page.label.toLowerCase()}.</h2>
            </div>
            <div className="faq-list">
              {faq.map(([question, answer], index) => (
                <details key={question} open={index === 0}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </Container>
        </section>

        <section className="section cta">
          <Container>
            <h2>There is a name waiting in your story together.</h2>
            <p className="lead">Tell us a little about your companion and generate six personalized names with meaning.</p>
            <a className="button button--primary" href="#generator">Generate pet names</a>
          </Container>
        </section>
      </main>

      <footer>
        <Container className="footer-row">
          <div className="footer-brand">
            <a href="/" aria-label="PetzName home">PetzName</a>
            <span>Generate personalized names for every kind of companion.</span>
          </div>
          <nav className="footer-nav" aria-label="PetzName information">
            <a href="/about"><strong>About</strong><small>Our story and values</small></a>
            <a href="/contact"><strong>Contact</strong><small>Feedback and support</small></a>
            <a href="/privacy"><strong>Privacy</strong><small>How information is handled</small></a>
            <a href="/terms"><strong>Terms</strong><small>Service guidelines</small></a>
          </nav>
        </Container>
      </footer>
    </>
  );
}
