import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowDown, ArrowRight, Check, ChevronDown, ExternalLink, HandHelping, IdCard, Mail, Phone } from "lucide-react";
import { benefitSources, cashGifts, discountGroups, ncscContact } from "@/lib/benefits";
import { portalLinks } from "@/lib/site";
import { supabase } from "@/lib/supabase";
import { LinkButton, PageHeader } from "@/components/ui";

/** Built once and refreshed every hour, so the links below follow the services table. */
export const revalidate = 3600;

/** The service pages this page sends people to. Falls back to the topic list if a service was renamed. */
async function serviceLinks() {
  const { data } = await supabase.from("services").select("id,title").in("title", ["Senior Citizen ID", "Social Pension"]);
  const idOf = (title: string) => data?.find((row) => row.title === title)?.id;
  const id = idOf("Senior Citizen ID");
  const pension = idOf("Social Pension");
  return {
    seniorId: id ? portalLinks.service(id) : portalLinks.category("Documents"),
    pension: pension ? portalLinks.service(pension) : portalLinks.category("Financial"),
  };
}

/** The four benefits most people ask about first, each a jump to its section. */
const glance = [
  { figure: "20% off", text: "and no VAT on medicines, fares, meals and more", href: "#discount" },
  { figure: "5% off", text: "your water and electricity bill", href: "#utilities" },
  { figure: "₱1,000", text: "a month for seniors with little or no income", href: "#pension" },
  { figure: "₱10,000", text: "when you reach 80, 85, 90 and 95", href: "#cash-gifts" },
];

const sections = [
  { id: "id", title: "Your senior citizen ID" },
  { id: "discount", title: "20% discount and no VAT" },
  { id: "utilities", title: "5% off water and electricity" },
  { id: "health", title: "Free health care and PhilHealth" },
  { id: "money", title: "Money you may receive" },
  { id: "more", title: "More privileges" },
  { id: "refused", title: "If a store refuses your discount" },
  { id: "ask", title: "Where to ask" },
  { id: "next", title: "What to do next" },
  { id: "sources", title: "Sources" },
];

function Contents() {
  return (
    <ol className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
      {sections.map((section) => (
        <li key={section.id}>
          <a href={`#${section.id}`} className="flex min-h-12 items-center rounded-xl px-3 text-lg text-primary-strong underline-offset-4 hover:bg-surface hover:underline">
            {section.title}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** "Based on: RA 9994" line at the end of a section, linking to the list of sources. */
function Basis({ children }: { children: ReactNode }) {
  return <p className="mt-5 text-base text-ink-muted">Based on: <a href="#sources" className="underline underline-offset-4">{children}</a></p>;
}

function Section({ id, children }: { id: string; children: ReactNode }) {
  const title = sections.find((section) => section.id === id)?.title;
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-28 border-t border-line py-10 first:border-t-0 first:pt-0">
      <h2 id={`${id}-heading`} className="font-display text-3xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Ticks({ items }: { items: string[] }) {
  return (
    <ul className="mt-3 space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-lg">
          <Check aria-hidden className="mt-1 size-5 shrink-0 text-primary" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default async function BenefitsPage() {
  const links = await serviceLinks();
  return (
    <>
      <PageHeader title="Benefits for senior citizens"
        description="For Filipino citizens aged 60 or older. Show your senior citizen ID to use them, and ask your local Office for Senior Citizens Affairs (OSCA) if you need help." />

      {/* The page's one marigold moment: what you can get, before any rules. */}
      <section aria-labelledby="glance-heading" className="mb-10 rounded-[2rem] bg-accent-tint p-5 sm:p-7">
        <h2 id="glance-heading" className="font-display text-2xl font-semibold">At a glance</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {glance.map((item) => (
            <li key={item.href}>
              <a href={item.href} className="group flex h-full min-h-12 flex-col rounded-2xl bg-surface p-5 shadow-sm ring-1 ring-line transition-colors hover:ring-primary">
                <span className="font-display text-4xl font-semibold tabular-nums text-ink">{item.figure}</span>
                <span className="mt-1 flex-1 text-lg">{item.text}</span>
                <span className="mt-3 inline-flex items-center gap-1.5 text-base font-semibold text-primary underline underline-offset-4">
                  Read more<ArrowDown aria-hidden className="size-4 transition-transform group-hover:translate-y-0.5" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
        <nav aria-label="On this page" className="mb-8 lg:mb-0">
          {/* Phones and tablets: folded away so the first benefit is on the first screen. */}
          <details className="group rounded-2xl bg-surface-tint lg:hidden">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 font-display text-xl font-semibold [&::-webkit-details-marker]:hidden">
              On this page
              <ChevronDown aria-hidden className="size-6 text-primary transition-transform group-open:rotate-180" />
            </summary>
            <div className="px-2 pb-3"><Contents /></div>
          </details>
          <div className="hidden rounded-2xl bg-surface-tint p-5 lg:sticky lg:top-28 lg:block">
            <p className="font-display text-xl font-semibold">On this page</p>
            <div className="mt-3"><Contents /></div>
          </div>
        </nav>

        <article className="min-w-0 max-w-3xl">
          <Section id="id">
            <p className="mt-3 text-xl">These benefits are for Filipino citizens who live in the Philippines and are <strong>60 years old or older</strong>. Dual citizens can also qualify after living in the Philippines for at least six months.</p>
            <div className="mt-6 flex gap-4 rounded-2xl bg-surface p-6 ring-2 ring-primary">
              <IdCard aria-hidden className="mt-1 size-8 shrink-0 text-primary" />
              <div>
                <h3 className="font-display text-2xl font-semibold">Show your senior citizen ID</h3>
                <p className="mt-2 text-lg">The OSCA of your city or municipality gives this ID <strong>for free</strong>, and it is honored everywhere in the country. Your passport or another government ID that shows your age and citizenship also works, such as a driver&apos;s license, voter&apos;s ID, SSS or GSIS ID, PRC card or postal ID.</p>
                <p className="mt-3 text-lg">The OSCA also gives a free <strong>purchase booklet</strong> for your medicines.</p>
                <Link href={links.seniorId} className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-xl text-lg font-semibold text-primary underline underline-offset-4">
                  How to get a senior citizen ID<ArrowRight aria-hidden className="size-5" />
                </Link>
              </div>
            </div>
            <Basis>RA 9994, Sections 3, 4 and 6</Basis>
          </Section>

          <Section id="discount">
            <p className="mt-3 text-xl">You pay 20% less, and no VAT, on these. The discount is for your own use.</p>
            <div className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-2">
              {discountGroups.map((group) => (
                <div key={group.title}>
                  <h3 className="font-display text-2xl font-semibold">{group.title}</h3>
                  <Ticks items={group.items} />
                </div>
              ))}
            </div>
            <p className="mt-6 text-lg"><strong>Good to know:</strong> if a store has its own sale, you get whichever discount is bigger, not both.</p>
            <Basis>RA 9994, Section 4, and its Implementing Rules</Basis>
          </Section>

          <Section id="utilities">
            <p className="mt-3 text-xl">You can get 5% off your monthly water and electricity bill when:</p>
            <Ticks items={[
              "the meter is in your name,",
              "you use no more than 100 kWh of electricity and 30 cubic meters of water a month, and",
              "no one else in your home already gets this discount (one per household).",
            ]} />
            <p className="mt-4 text-lg">Ask your water and electricity companies. They will ask for proof of your age, citizenship and address, and the discount is renewed once a year.</p>
            <Basis>RA 9994, Section 4(c), and its Implementing Rules</Basis>
          </Section>

          <Section id="health">
            <Ticks items={[
              "Free medical and dental services, laboratory tests and X-rays in government hospitals and health centers.",
              "Free flu and pneumonia vaccines from the Department of Health for senior citizens who are poor (indigent).",
              "Every senior citizen is covered by PhilHealth.",
            ]} />
            <Basis>RA 9994, Section 4(e) and (f); RA 10645</Basis>
          </Section>

          <Section id="money">
            <h3 id="pension" className="mt-5 scroll-mt-28 font-display text-2xl font-semibold">Social pension: at least ₱1,000 a month</h3>
            <p className="mt-2 text-lg">For senior citizens who are poor (indigent), which means:</p>
            <Ticks items={[
              "frail, sickly or with a disability,",
              "no pension from the government or a private company,",
              "no permanent income, and",
              "no regular support from family or relatives.",
            ]} />
            <p className="mt-4 text-lg">Ask your OSCA or the city or municipal social welfare office to check if you qualify. They also announce when the money is given out.</p>
            <Link href={links.pension} className="mt-3 inline-flex min-h-12 items-center gap-2 rounded-xl text-lg font-semibold text-primary underline underline-offset-4">
              Read about the social pension and ask for help<ArrowRight aria-hidden className="size-5" />
            </Link>

            <h3 id="cash-gifts" className="mt-8 scroll-mt-28 font-display text-2xl font-semibold">Cash gifts on milestone birthdays</h3>
            <p className="mt-2 text-lg">Every Filipino, here or abroad, receives a cash gift from the government upon reaching these ages:</p>
            <table className="mt-4 w-full max-w-xl overflow-hidden rounded-2xl bg-surface text-left text-lg ring-1 ring-line">
              <caption className="sr-only">Cash gift by age</caption>
              <thead className="bg-surface-tint">
                <tr><th scope="col" className="px-5 py-3 font-semibold">Age reached</th><th scope="col" className="px-5 py-3 font-semibold">Cash gift</th></tr>
              </thead>
              <tbody>
                {cashGifts.map((gift) => (
                  <tr key={gift.age} className="border-t border-line">
                    <td className="px-5 py-3">{gift.age}</td>
                    <td className="px-5 py-3 font-semibold tabular-nums">{gift.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-lg">The gift is given within one year of reaching the age. The National Commission of Senior Citizens keeps the list with your city or municipality, so ask your OSCA if you have not been contacted.</p>

            <h3 className="mt-8 font-display text-2xl font-semibold">Help for the family after a death</h3>
            <p className="mt-2 text-lg">When a poor (indigent) senior citizen dies, the nearest relative can receive at least ₱2,000.</p>
            <Basis>RA 11916; RA 11982; RA 9994, Sections 3(h) and 4(l); DSWD Social Pension Program</Basis>
          </Section>

          <Section id="more">
            <Ticks items={[
              "Express lanes, or being served first, in all shops and government offices.",
              "Scholarships and financial help for college, vocational and technical courses.",
              "No training fees for government livelihood and skills programs.",
            ]} />
            <Basis>RA 9994, Section 4(d), (g) and (k)</Basis>
          </Section>

          <Section id="refused">
            <p className="mt-3 text-xl">Refusing a valid senior citizen discount is against the law. A business can be fined ₱50,000 to ₱100,000 for a first offense, its owners can go to jail, and it can lose its business permit.</p>
            <p className="mt-3 text-lg">Your OSCA keeps track of businesses that do not follow the law and can help you file a complaint.</p>
            <Basis>RA 9994, Sections 6 and 7</Basis>
          </Section>

          <Section id="ask">
            <p className="mt-3 text-xl"><strong>Start with your OSCA.</strong> Every city and municipality has one. It gives IDs and purchase booklets, answers questions, and helps with complaints.</p>
            <div className="mt-6 rounded-2xl bg-surface p-6 ring-1 ring-line">
              <h3 className="font-display text-2xl font-semibold">National Commission of Senior Citizens</h3>
              <p className="mt-1 text-lg text-ink-muted">The national office for senior citizens&apos; programs. Central office:</p>
              {/* Big rows with the action in words, easy to tap with an unsteady hand. */}
              <ul className="mt-4 space-y-2">
                <li>
                  <a href={`mailto:${ncscContact.email}`} className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-0.5 rounded-xl border-2 border-line-strong px-4 py-2 text-lg hover:bg-primary-tint">
                    <Mail aria-hidden className="size-6 shrink-0 text-primary" /><span className="font-bold">Email</span>
                    <span className="break-all font-semibold text-primary underline underline-offset-4">{ncscContact.email}</span>
                  </a>
                </li>
                {ncscContact.phones.map((phone) => (
                  <li key={phone}>
                    <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-0.5 rounded-xl border-2 border-line-strong px-4 py-2 text-lg hover:bg-primary-tint">
                      <Phone aria-hidden className="size-6 shrink-0 text-primary" /><span className="font-bold">Call</span>
                      <span className="font-semibold tabular-nums text-primary underline underline-offset-4">{phone}</span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-lg">{ncscContact.address}</p>
              <a href="https://www.ncsc.gov.ph/regional-offices" target="_blank" rel="noreferrer"
                className="mt-2 inline-flex min-h-12 items-center gap-2 text-lg font-semibold text-primary underline underline-offset-4">
                See the NCSC regional offices<ExternalLink aria-hidden className="size-5 shrink-0" /><span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
          </Section>

          <Section id="next">
            <ol className="mt-5 space-y-4">
              {[
                { title: "Get your senior citizen ID", text: "It is free from the OSCA of your city or municipality.", href: links.seniorId, label: "How to get the ID" },
                { title: "Bring it every time", text: "Show it when you buy medicine, ride, eat out or pay a bill, and ask for your discount.", href: "", label: "" },
                { title: "Ask for help when you need it", text: "Choose a service here and send a request. The office replies in My requests.", href: portalLinks.services, label: "Find a service" },
              ].map((step, index) => (
                <li key={step.title} className="flex gap-4">
                  <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-display text-xl font-semibold text-white">{index + 1}</span>
                  <div>
                    <h3 className="font-display text-2xl font-semibold"><span className="sr-only">Step {index + 1}: </span>{step.title}</h3>
                    <p className="mt-1 text-lg">{step.text}</p>
                    {step.href && (
                      <Link href={step.href} className="mt-1 inline-flex min-h-12 items-center gap-2 text-lg font-semibold text-primary underline underline-offset-4">
                        {step.label}<ArrowRight aria-hidden className="size-5" />
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ol>
            <LinkButton href={portalLinks.services} size="lg" className="mt-6" icon={<HandHelping aria-hidden className="size-6" />}>Ask for help with a service</LinkButton>
          </Section>

          <section id="sources" aria-labelledby="sources-heading" className="scroll-mt-28 rounded-2xl bg-surface-tint p-6">
            <h2 id="sources-heading" className="font-display text-2xl font-semibold">Sources</h2>
            <p className="mt-2 text-lg">Taken from official texts on 10 December 2026. Laws change, so check with your OSCA before you go.</p>
            <ul className="mt-4 space-y-2">
              {benefitSources.map((source) => (
                <li key={source.id}>
                  <a href={source.href} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-2 text-lg text-primary-strong underline underline-offset-4">
                    {source.label}<ExternalLink aria-hidden className="size-5 shrink-0" /><span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </article>
      </div>
    </>
  );
}
