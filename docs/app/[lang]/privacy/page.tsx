import type { Metadata } from "next";
import { LandingNav } from "@/components/landing/LandingNav";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { buildMetadata } from "@/lib/metadata";
import { resolveLang } from "@/lib/i18n";

const text = { en: { title: "Privacy and data handling", description: "PanDB 1.0.0 provides a local Linux Web runtime. Local data is stored in the configured data directory. Database connections, external AI providers, optional drivers and plugins may contact their configured services; review their terms and settings before use. The release was not a comprehensive privacy or telemetry audit. No hosted PanDB documentation site or hosted account service is verified for this release. Never submit database credentials or private data in public issues." }, cn: { title: "隐私与数据处理", description: "PanDB 1.0.0 提供本地 Linux Web 运行包；本地数据保存在实际配置的数据目录中。数据库连接、外部 AI 服务、可选驱动及插件可能访问其配置的服务，请在使用前核对相应条款与设置。本次发行并非完整隐私或遥测审计，尚无经核验的 PanDB 托管文档站或账号服务。请勿在公开 Issue 中提交数据库凭据或私有数据。" } };
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const l = resolveLang((await params).lang);
  return buildMetadata({ ...text[l], path: `/${l}/privacy`, lang: l });
}
export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const l = resolveLang((await params).lang);
  return <main className="min-h-screen bg-landing-bg text-landing-ink"><LandingNav lang={l} /><section className="max-w-[1180px] mx-auto px-7 py-28"><h1 className="text-3xl font-bold">{text[l].title}</h1><p className="mt-6 text-landing-muted">{text[l].description}</p><a className="landing-inline-link" href="https://github.com/ActiveInAI/PanDB/issues">GitHub Issues</a></section><LandingFooter lang={l} /></main>;
}
