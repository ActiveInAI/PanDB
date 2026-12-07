import type { Metadata } from "next";
import { LandingNav } from "@/components/landing/LandingNav";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { buildMetadata } from "@/lib/metadata";
import { resolveLang } from "@/lib/i18n";

const text = { en: { title: "Sponsors & partners", description: "No PanDB-specific sponsorship or partnership has been verified for this release. Upstream DBX acknowledgments are separate and do not imply endorsement of PanDB." }, cn: { title: "赞助与合作", description: "本次发行尚未核验任何 PanDB 专属赞助或合作关系。上游 DBX 的致谢归属上游项目，不代表对 PanDB 的背书。" } };
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const l = resolveLang((await params).lang);
  return buildMetadata({ ...text[l], path: `/${l}/sponsors`, lang: l });
}
export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const l = resolveLang((await params).lang);
  return <main className="min-h-screen bg-landing-bg text-landing-ink"><LandingNav lang={l} /><section className="max-w-[1180px] mx-auto px-7 py-28"><h1 className="text-3xl font-bold">{text[l].title}</h1><p className="mt-6 text-landing-muted">{text[l].description}</p><a className="landing-inline-link" href="https://github.com/ActiveInAI/PanDB/issues">GitHub Issues</a></section><LandingFooter lang={l} /></main>;
}
