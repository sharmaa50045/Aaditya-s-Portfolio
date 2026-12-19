import type { Metadata } from "next";
import { BottomNav } from "@/components/BottomNav";
import { ContentProvider } from "@/components/ContentProvider";
import { MotionProvider } from "@/components/MotionProvider";
import { NavProvider } from "@/components/NavProvider";
import { Splash } from "@/components/Splash";
import { TopBar } from "@/components/TopBar";
import { AboutScreen } from "@/components/screens/AboutScreen";
import { ContactScreen } from "@/components/screens/ContactScreen";
import { HomeScreen } from "@/components/screens/HomeScreen";
import { JourneyScreen } from "@/components/screens/JourneyScreen";
import { WorkScreen } from "@/components/screens/WorkScreen";
import { siteUrl } from "@/lib/default-content";


import { getContent } from "@/lib/store";

// Static page, regenerated instantly when you save in /admin (and at most every 10 minutes otherwise).
export const revalidate = 600;

export async function generateMetadata(): Promise<Metadata> {
  const { profile, seo } = await getContent();
  const title = `${profile.name} | ${profile.title}`;
  return {
    title: { absolute: title },
    description: seo.description,
    keywords: [profile.name, profile.title, ...profile.rotatingRoles, profile.location, "Portfolio"],
    alternates: { canonical: "/" },
    openGraph: { type: "website", url: "/", siteName: profile.name, title, description: seo.description, locale: "en_IN" },
    twitter: { card: "summary_large_image", title, description: seo.description },
    robots: { index: true, follow: true },
  };
}

export default async function Page() {
  const content = await getContent();
  const { profile, contact, skills, socials, education } = content;

  // JSON-LD Person schema for rich search results.
  const personLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.title,
    url: siteUrl,
    email: `mailto:${contact.email}`,
    telephone: contact.phoneE164,
    address: { "@type": "PostalAddress", addressLocality: contact.location.split(",")[0], addressCountry: "IN" },
    alumniOf: education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.school })),
    knowsAbout: skills.flatMap((g) => g.items),
    sameAs: Object.values(socials).filter((u) => u && u.startsWith("http")),
  };

  return (
    <ContentProvider content={content}>
      <MotionProvider>
        <NavProvider>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
          <Splash />
          <TopBar />
          <main id="main">
            <HomeScreen />
            <AboutScreen />
            <WorkScreen />
            <JourneyScreen />
            <ContactScreen />
          </main>
          <BottomNav />
        </NavProvider>
      </MotionProvider>
    </ContentProvider>
  );
}
