import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site-layout";
import { Reveal } from "@/components/reveal";
import { ORGANIZATION_ID, SOCIAL_IMAGE, siteUrl } from "@/lib/site";

// A reference page on AI in Mauritius: the national milestones with their
// sources, what they mean for a business here, and how to start. It is written
// to be read by people, search engines and AI assistants alike, so every fact
// carries a date and a source, and the questions at the end are the same ones
// sent to search engines as structured data.

const PAGE_PATH = "/ai-mauritius";
const PUBLISHED = "2026-11-29";
const UPDATED = "2026-11-29";
const UPDATED_LABEL = "29 November 2026";
const pageTitle = "AI in Mauritius: The 2026 Guide for Businesses | Aplica";
const pageDescription =
  "AI in Mauritius in 2026: the national AI strategy and FAIR guidelines, tax incentives, the AI Marketplace and Registry, and how a Mauritian business can start.";

const sources = {
  oecdStrategy: {
    label: "OECD.AI policy record: Mauritius Artificial Intelligence Strategy",
    href: "https://oecd.ai/en/dashboards/policy-initiatives/mauritius-artificial-intelligence-ai-strategy-7829",
  },
  oecdSandbox: {
    label: "OECD.AI policy record: Sandbox Framework",
    href: "https://oecd.ai/en/dashboards/policy-initiatives/sandbox-framework-for-adoption-of-innovative-technologies-in-the-public-sector-9187",
  },
  oecdCouncil: {
    label: "OECD.AI policy record: Mauritius AI Council",
    href: "https://oecd.ai/en/dashboards/policy-initiatives/mauritius-ai-council-1646",
  },
  oecdFinance: {
    label: "OECD.AI policy record: Finance Act 2024",
    href: "https://oecd.ai/en/dashboards/policy-initiatives/finance-act-2024-6496",
  },
  undp: {
    label: "UNDP press release, 10 April 2026",
    href: "https://www.undp.org/mauritius-seychelles/press-releases/mauritius-launches-national-ai-strategy-and-fair-guidelines-supported-undp",
  },
  registry: {
    label: "Developing Telecoms, 24 June 2026",
    href: "https://www.developingtelecoms.com/telecom-business/operator-news/20434-mauritius-telecom-ai-learning-lead-to-national-ai-registry.html",
  },
  mcci: {
    label: "MCCI business update, July 2026",
    href: "https://www.mcci.org/en/media-news-events/business-updates/launch-of-national-survey-on-ai-adoption-readiness-and-governance/",
  },
  ucl: {
    label: "UCL Engineering news, September 2026",
    href: "https://www.ucl.ac.uk/engineering/news/2026/sep/ucl-and-university-mauritius-agree-new-ai-education-partnership",
  },
  aiUnit: {
    label: "AI Unit, Ministry of Information Technology, Communication and Innovation",
    href: "https://aim.govmu.org/aim/",
  },
  marketplace: {
    label: "AI Marketplace, the official platform for AI solution providers in Mauritius",
    href: "https://aimarketplace.govmu.org/",
  },
  registrySite: {
    label: "Mauritius AI Registry, operated by Mauritius Telecom",
    href: "https://www.airegistry.mu/",
  },
  network: {
    label: "Mauritius AI Network directory, an independent listing",
    href: "https://mauritiusai.org/directory",
  },
} as const;

type SourceKey = keyof typeof sources;

const milestones: { when: string; title: string; body: string; source: SourceKey }[] = [
  {
    when: "2018",
    title: "A first national AI strategy",
    body: "Mauritius published its first Artificial Intelligence Strategy, targeting six sectors: agriculture, health, fintech, transport, manufacturing and the ocean economy.",
    source: "oecdStrategy",
  },
  {
    when: "2020",
    title: "A sandbox for the public sector",
    body: "A Sandbox Framework for Adoption of Innovative Technologies in the Public Sector was introduced, so that a public body can evaluate an early version of an innovative product before adopting it.",
    source: "oecdSandbox",
  },
  {
    when: "2022",
    title: "The Mauritius Emerging Technologies Council",
    body: "The Mauritius Emerging Technologies Council was established to advise the Government on emerging-technology policy, encourage innovation and build partnerships with industry. The OECD's record of the 2018 strategy describes it as a broader evolution of the AI council that the strategy had recommended.",
    source: "oecdCouncil",
  },
  {
    when: "27 July 2024",
    title: "Tax incentives for AI specialists",
    body: "The Finance (Miscellaneous Provisions) Act 2024 introduced tax incentives and exemptions which the OECD's policy record describes as being for companies specialising in AI products and services.",
    source: "oecdFinance",
  },
  {
    when: "9 April 2026",
    title: "The National AI Strategy and the FAIR Guidelines",
    body: "Mauritius launched its National AI Strategy and the FAIR Guidelines, a national ethical framework for AI. The work was led by the AI Unit of the Ministry of Information Technology, Communication and Innovation, with technical and strategic support from UNDP. The guidelines are grounded in the principles of Fairness, Accountability, Inclusiveness and Integrity, and Responsibility.",
    source: "undp",
  },
  {
    when: "Reported June 2026",
    title: "The Mauritius AI Registry",
    body: "Mauritius Telecom built the Mauritius AI Registry, an open-source national registry of AI models, agents and skills. The report describes it as a sovereign resource focused on local relevance.",
    source: "registry",
  },
  {
    when: "27 July 2026",
    title: "A national survey of AI adoption",
    body: "The Mauritius Chamber of Commerce and Industry, with the Outsourcing and Telecommunications Association of Mauritius (OTAM) and CAPFOR Mauritius, launched a national survey to measure how far Mauritian companies have adopted AI, how ready they are and how they govern it.",
    source: "mcci",
  },
  {
    when: "Reported September 2026",
    title: "UCL and the University of Mauritius",
    body: "UCL and the University of Mauritius agreed an AI education partnership with a three-year framework for student projects, making Mauritius the first country to take part in UCL's IXN Global South-South Programme. At the inaugural meeting on 4 August 2026, nine UCL students presented working prototypes that run offline in Mauritius, and an AI Engineering Lab at the University of Mauritius was due to begin operating in October 2026.",
    source: "ucl",
  },
];

const useCases = [
  {
    title: "Enquiries and bookings",
    body: "An AI agent reads incoming messages, answers the routine ones with your own information and hands the rest to a person. Aplica built an AI agent to automate responses to villa rental enquiries.",
  },
  {
    title: "Documents and data entry",
    body: "Invoices, forms and emails arrive as unstructured text. An extraction step turns them into clean records in your accounting or booking system, with a person checking exceptions.",
  },
  {
    title: "Back-office workflows",
    body: "Approvals, reminders, reconciliations and reports that someone runs by hand every week. These are the quickest wins, because the steps are already known.",
  },
  {
    title: "Customer support triage",
    body: "Messages are classified, routed to the right person and drafted for reply. The aim is faster replies without extra headcount.",
  },
];

const steps = [
  {
    step: "01",
    title: "Map one process",
    body: "A discovery session walks through how work actually flows today, where time is lost and which systems hold the data.",
  },
  {
    step: "02",
    title: "Prototype in days",
    body: "A working prototype, built with low-code and AI tooling, so you judge results rather than slides.",
  },
  {
    step: "03",
    title: "Measure, then extend",
    body: "We compare hours saved, response times and error rates with the starting point before automating anything else.",
  },
];

const checklist = [
  "Who will build it, and who will maintain it once it is live",
  "Where your data is stored and processed, and who can see it",
  "Whether the result is yours to keep if you stop working with them",
  "How success is measured, and by when",
  "What a first phase costs, and exactly what it delivers",
  "What they have built before, and whether you can see it working",
];

// Shown on the page and sent to search engines as structured data.
const faqs = [
  {
    question: "Does Mauritius have a national AI strategy?",
    answer:
      "Yes. Mauritius published its first AI strategy in 2018. On 9 April 2026 it launched a new National AI Strategy together with the FAIR Guidelines. The work was led by the AI Unit of the Ministry of Information Technology, Communication and Innovation, with technical and strategic support from UNDP.",
  },
  {
    question: "What are the FAIR Guidelines?",
    answer:
      "The FAIR Guidelines are Mauritius's national ethical framework for AI, launched alongside the 2026 strategy. They are grounded in the principles of Fairness, Accountability, Inclusiveness and Integrity, and Responsibility.",
  },
  {
    question: "Are there incentives for AI companies in Mauritius?",
    answer:
      "The OECD.AI policy navigator records that the Finance (Miscellaneous Provisions) Act 2024 introduced tax incentives and exemptions for companies specialising in AI products and services. Tax measures can change from one budget to the next, so check who qualifies and the current terms with the Mauritius Revenue Authority or a tax adviser.",
  },
  {
    question: "How do I find an AI company or consultancy in Mauritius?",
    answer:
      "Start with the Government's AI Marketplace, which lists AI solution providers, and the Mauritius AI Network directory, an independent listing of AI professionals and organisations. The Mauritius AI Registry is a different kind of resource: it catalogues AI models, agents and skills, not companies. You can also approach a consultancy directly. Aplica is an AI and software consultancy based in Coromandel, Mauritius, founded in 2015, and is available for projects in Mauritius and remotely for clients abroad.",
  },
  {
    question: "What does an AI automation project cost in Mauritius?",
    answer:
      "It depends on the process and the systems involved, so there is no standard price. Aplica starts with a discovery session, then scopes the work, agrees the outcomes and delivers in short, measurable phases, so the first phase is small enough to judge on its results before you commit to more.",
  },
  {
    question: "Can a small business in Mauritius use AI agents?",
    answer:
      "Yes. In our view small businesses are often good candidates, because the repetitive work usually sits with one person. Enquiry handling, document entry and weekly reporting are common starting points. Aplica built an AI agent to automate responses to villa rental enquiries.",
  },
];

export const Route = createFileRoute("/ai-mauritius")({
  component: AiMauritiusPage,
  head: () => ({
    meta: [
      { title: pageTitle },
      { name: "description", content: pageDescription },
      { property: "og:title", content: pageTitle },
      { property: "og:description", content: pageDescription },
      { property: "og:url", content: siteUrl(PAGE_PATH) },
      { property: "og:type", content: "article" },
      { property: "article:published_time", content: PUBLISHED },
      { property: "article:modified_time", content: UPDATED },
    ],
    links: [{ rel: "canonical", href: siteUrl(PAGE_PATH) }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Article",
              "@id": `${siteUrl(PAGE_PATH)}#article`,
              headline: "AI in Mauritius: the 2026 guide for businesses",
              description: pageDescription,
              url: siteUrl(PAGE_PATH),
              mainEntityOfPage: siteUrl(PAGE_PATH),
              image: SOCIAL_IMAGE.url,
              datePublished: PUBLISHED,
              dateModified: UPDATED,
              inLanguage: "en-GB",
              author: { "@id": ORGANIZATION_ID },
              publisher: { "@id": ORGANIZATION_ID },
              about: [
                { "@type": "Thing", name: "Artificial intelligence in Mauritius" },
                { "@type": "Country", name: "Mauritius" },
              ],
              citation: Object.values(sources).map((s) => s.href),
            },
            {
              "@type": "FAQPage",
              "@id": `${siteUrl(PAGE_PATH)}#faq`,
              about: { "@id": ORGANIZATION_ID },
              mainEntity: faqs.map((f) => ({
                "@type": "Question",
                name: f.question,
                acceptedAnswer: { "@type": "Answer", text: f.answer },
              })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: siteUrl("/") },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "AI in Mauritius",
                  item: siteUrl(PAGE_PATH),
                },
              ],
            },
          ],
        }),
      },
    ],
  }),
});

function SourceLink({ id }: { id: SourceKey }) {
  const s = sources[id];
  return (
    <a
      href={s.href}
      target="_blank"
      rel="noreferrer"
      className="text-xs font-semibold uppercase tracking-wider text-primary underline-offset-4 hover:underline"
    >
      Source: {s.label}
    </a>
  );
}

function AiMauritiusPage() {
  return (
    <SiteLayout>
      <article>
        {/* Introduction */}
        <section className="px-5 py-10 md:py-16">
          <div className="mx-auto max-w-7xl">
            <Reveal className="max-w-3xl">
              <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
                <Link to="/" className="hover:text-primary">
                  Home
                </Link>
                <span aria-hidden className="mx-2">
                  /
                </span>
                <span className="text-deep">AI in Mauritius</span>
              </nav>
              <h1 className="mt-6 text-4xl font-extrabold leading-tight text-deep md:text-5xl">
                AI in Mauritius: where things stand in 2026, and how a business can start
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
                Mauritius now has a national AI strategy, an ethics framework, an official AI
                marketplace, a national AI registry and tax incentives introduced in 2024 for
                companies specialising in AI. This page sets out those milestones with their
                sources, what we think they mean for a company operating here, and the practical
                first steps we recommend as a Mauritian AI consultancy.
              </p>
              <p className="mt-4 text-sm text-muted-foreground">
                Written by Aplica Ltd, Coromandel, Mauritius.{" "}
                <time dateTime={UPDATED}>Updated {UPDATED_LABEL}</time>.
              </p>
            </Reveal>
          </div>
        </section>

        {/* Milestones */}
        <section className="bg-card px-5 py-14 md:py-20">
          <div className="mx-auto max-w-7xl">
            <Reveal>
              <span className="eyebrow">The national picture</span>
              <h2 className="mt-3 max-w-3xl text-3xl font-bold text-deep md:text-4xl">
                Eight milestones that shape AI in Mauritius
              </h2>
              <p className="mt-4 max-w-2xl text-muted-foreground">
                Dates and facts below come from the public record. Each item links to its source.
              </p>
            </Reveal>
            <ol className="mt-10 grid gap-6 md:grid-cols-2">
              {milestones.map((m, i) => (
                <li key={m.title} className="flex">
                  <Reveal
                    as="article"
                    delay={i * 60}
                    className="flex w-full flex-col rounded-2xl border border-border bg-background p-7"
                  >
                    <span className="font-display text-sm font-bold uppercase tracking-widest text-primary">
                      {m.when}
                    </span>
                    <h3 className="mt-2 text-xl font-bold text-deep">{m.title}</h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                      {m.body}
                    </p>
                    <p className="mt-4">
                      <SourceLink id={m.source} />
                    </p>
                  </Reveal>
                </li>
              ))}
            </ol>
            <Reveal delay={120}>
              <p className="mt-8 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                The{" "}
                <a
                  href={sources.aiUnit.href}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-primary hover:underline"
                >
                  AI Unit
                </a>{" "}
                of the Ministry of Information Technology, Communication and Innovation led the 2026
                strategy. The{" "}
                <a
                  href={sources.marketplace.href}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-primary hover:underline"
                >
                  AI Marketplace
                </a>{" "}
                is the official platform where AI solution providers are listed and where an
                organisation can submit a problem to be matched with a solution. The{" "}
                <a
                  href={sources.registrySite.href}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-primary hover:underline"
                >
                  Mauritius AI Registry
                </a>
                , operated by Mauritius Telecom, catalogues locally relevant AI models, agents and
                skills. The{" "}
                <a
                  href={sources.network.href}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-primary hover:underline"
                >
                  Mauritius AI Network
                </a>{" "}
                runs an independent directory of AI professionals and organisations.
              </p>
            </Reveal>
          </div>
        </section>

        {/* What it means */}
        <section className="px-5 py-14 md:py-20">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <Reveal>
              <span className="eyebrow">Our reading</span>
              <h2 className="mt-3 text-3xl font-bold text-deep md:text-4xl">
                Four things a Mauritian business can take from this
              </h2>
              <p className="mt-4 max-w-md text-muted-foreground">
                These are our own views, drawn from the record above.
              </p>
            </Reveal>
            <div className="space-y-6">
              {[
                {
                  title: "The direction is set",
                  body: "With a strategy, an ethics framework and a dedicated unit in place, we expect public bodies and large companies to ask their suppliers how they use AI. Being able to show how your automation handles data and decisions is likely to become a commercial advantage.",
                },
                {
                  title: "Adoption is still early",
                  body: "The national survey launched in July 2026 was set up to establish a baseline for AI adoption across Mauritian companies, which suggests reliable national figures were not yet available when it began. A business that automates one process well now is unlikely to be behind its market.",
                },
                {
                  title: "Skills are arriving locally",
                  body: "UCL students have already built AI tools that run in Mauritius, including a Mauritian Creole language model, and the partnership is designed to connect University of Mauritius students and academics with challenges identified by government and industry. As that work starts, hiring and partnering locally should get easier.",
                },
                {
                  title: "The incentives are worth a question",
                  body: "The OECD's record describes the 2024 tax measures as aimed at companies specialising in AI products and services. We have not set out the detailed conditions here, so if AI is part of what you sell, or a significant investment for your business, ask your tax adviser whether any of the measures apply to you.",
                },
              ].map((item, i) => (
                <Reveal
                  key={item.title}
                  as="article"
                  delay={i * 70}
                  className="border-l-4 border-brand-gold pl-6"
                >
                  <h3 className="text-xl font-bold text-deep">{item.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{item.body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Use cases */}
        <section className="bg-deep px-5 py-14 md:py-20">
          <div className="mx-auto max-w-7xl">
            <Reveal>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-brand-gold">
                Where AI pays back first
              </span>
              <h2 className="mt-3 max-w-3xl text-3xl font-bold text-white md:text-4xl">
                Four processes a Mauritian business can automate first
              </h2>
            </Reveal>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {useCases.map((u, i) => (
                <Reveal
                  key={u.title}
                  as="article"
                  delay={i * 70}
                  className="rounded-2xl border border-white/10 bg-white/5 p-7"
                >
                  <h3 className="text-xl font-bold text-white">{u.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-secondary/80">{u.body}</p>
                </Reveal>
              ))}
            </div>
            <Reveal delay={200}>
              <p className="mt-8 text-sm text-secondary/70">
                See the full range on{" "}
                <Link
                  to="/services"
                  className="font-semibold text-white underline-offset-4 hover:underline"
                >
                  our services page
                </Link>
                .
              </p>
            </Reveal>
          </div>
        </section>

        {/* How to start */}
        <section className="px-5 py-14 md:py-20">
          <div className="mx-auto max-w-7xl">
            <Reveal>
              <span className="eyebrow">How to start</span>
              <h2 className="mt-3 text-3xl font-bold text-deep md:text-4xl">
                From one process to a working automation
              </h2>
            </Reveal>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {steps.map((p, i) => (
                <Reveal
                  key={p.step}
                  as="article"
                  delay={i * 90}
                  className="border-t-2 border-border pt-6"
                >
                  <div className="font-display text-3xl font-extrabold text-primary">{p.step}</div>
                  <h3 className="mt-3 text-xl font-bold text-deep">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Choosing a consultancy */}
        <section className="bg-card px-5 py-14 md:py-20">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <Reveal>
              <span className="eyebrow">Choosing a partner</span>
              <h2 className="mt-3 text-3xl font-bold text-deep md:text-4xl">
                What to ask any AI consultancy in Mauritius
              </h2>
              <p className="mt-4 max-w-md text-muted-foreground">
                Clear answers to these six questions separate a lasting automation from a demo.
              </p>
            </Reveal>
            <Reveal delay={80}>
              <ul className="space-y-3">
                {checklist.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 rounded-xl border border-border bg-background px-5 py-4 text-deep"
                  >
                    <span aria-hidden className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />
                    <span className="font-semibold">{item}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        {/* About Aplica, briefly */}
        <section className="px-5 py-14 md:py-20">
          <Reveal className="mx-auto max-w-7xl rounded-3xl border border-border bg-card p-8 md:p-12">
            <div className="grid gap-8 md:grid-cols-[1.2fr_0.8fr] md:items-center">
              <div>
                <span className="eyebrow">About the author</span>
                <h2 className="mt-3 text-2xl font-bold text-deep md:text-3xl">
                  Aplica is an AI and software consultancy in Mauritius
                </h2>
                <p className="mt-4 leading-relaxed text-muted-foreground">
                  Founded in 2015 and based in Coromandel, Aplica builds AI agents and automation,
                  custom software and product strategy. We are available for projects in Mauritius
                  and remotely for clients abroad. The work rests on our founder's 20 years in
                  software engineering, product leadership and applied AI, delivered in eight
                  countries.
                </p>
              </div>
              <div className="flex flex-wrap gap-4 md:justify-end">
                <Link to="/about" className="btn-secondary">
                  About Aplica
                </Link>
                <Link to="/collaborate" className="btn-primary">
                  Book a discovery session
                </Link>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Questions */}
        <section className="bg-card px-5 py-14 md:py-20">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <Reveal>
              <span className="eyebrow">Questions</span>
              <h2 className="mt-3 text-3xl font-bold text-deep md:text-4xl">
                Common questions about AI in Mauritius
              </h2>
            </Reveal>
            <div className="divide-y divide-border border-y border-border">
              {faqs.map((f, i) => (
                <Reveal key={f.question} as="article" delay={i * 60} className="py-6">
                  <h3 className="text-lg font-bold text-deep">{f.question}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.answer}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Sources */}
        <section className="px-5 pb-4 pt-14 md:pt-20">
          <div className="mx-auto max-w-7xl">
            <Reveal>
              <span className="eyebrow">Sources</span>
              <h2 className="mt-3 text-2xl font-bold text-deep">Where these facts come from</h2>
              <ul className="mt-6 grid gap-3 text-sm md:grid-cols-2">
                {Object.values(sources).map((s) => (
                  <li key={s.href}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary underline-offset-4 hover:underline"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-6 max-w-2xl text-xs leading-relaxed text-muted-foreground">
                This page is a general guide, not legal or tax advice. Incentives and programmes
                change; check the current terms with the authority concerned before relying on them.
              </p>
            </Reveal>
          </div>
        </section>
      </article>
    </SiteLayout>
  );
}
