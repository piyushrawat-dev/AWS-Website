import { CONTACT_EMAIL, ORG_ALT_NAMES, ORG_NAME, SITE_DESCRIPTION, absoluteUrl } from "./site.ts";

// EMERGING, NON-STANDARD convention (llmstxt.org). Google Search ignores llms.txt
// and no major AI service has confirmed using it; this is low-cost optionality only.
// Keep content factual: no statistics or unverified claims.
//
// Format (llmstxt.org): H1 name, blockquote summary, free-form detail, then H2
// sections of "- [title](url): notes" links. The "Optional" section holds links
// a reader can skip when context is short.

interface LinkItem {
  title: string;
  /** Site path (joined onto the base URL) or an absolute external URL. */
  href: string;
  note: string;
}

interface Section {
  heading: string;
  items: readonly LinkItem[];
}

export const LLMS_SECTIONS: readonly Section[] = [
  {
    heading: "About the group",
    items: [
      { title: "Home", href: "/", note: "Overview of the group, upcoming events and ways to join." },
      {
        title: "About",
        href: "/about",
        note: "Mission and the group's pillars: cloud learning, building projects, community, hackathons, certifications and career growth.",
      },
      {
        title: "Team",
        href: "/team",
        note: "Faculty, student leaders and members of the Media, Event, PR and Tech wings.",
      },
    ],
  },
  {
    heading: "Events and learning",
    items: [
      { title: "Events", href: "/events", note: "Upcoming and past AWS workshops, hackathons, quizzes and sessions." },
      {
        title: "Learning Hub",
        href: "/learning-hub",
        note: "Curated AWS certification prep, AWS training, the Cloud Practitioner exam guide and AWS Educate links.",
      },
      { title: "Gallery", href: "/gallery", note: "Photos and videos from past events, grouped by event." },
    ],
  },
  {
    heading: "Get involved",
    items: [
      {
        title: "Community",
        href: "/community",
        note: "Community channels on Meetup, WhatsApp, LinkedIn and Instagram, plus the contact email.",
      },
      {
        title: "Join the Builder Team",
        href: "/register",
        note: "Application form for students: contact and academic details, preferred wings and a resume upload.",
      },
    ],
  },
  {
    heading: "Certificates",
    items: [
      {
        title: "Verify a certificate",
        href: "/verify",
        note: "Enter a certificate ID to confirm a certificate issued by the group is genuine.",
      },
    ],
  },
  {
    heading: "Contact and profiles",
    items: [
      { title: "Email", href: `mailto:${CONTACT_EMAIL}`, note: "General enquiries to the core team." },
      { title: "Meetup", href: "https://www.meetup.com/tulas-university-dehradun/", note: "Meetup group where events are listed." },
      { title: "LinkedIn", href: "https://www.linkedin.com/company/aws-tulas/", note: "Official LinkedIn page." },
      { title: "Instagram", href: "https://www.instagram.com/aws.sbgtulas", note: "Official Instagram account." },
    ],
  },
  {
    heading: "Optional",
    items: [
      { title: "Sitemap", href: "/sitemap.xml", note: "Every public page, including per-event gallery pages." },
      {
        title: "Attendance",
        href: "/attendance",
        note: "Check-in form used during live events; submitting it issues the participant's certificate.",
      },
      {
        title: "AWS Certification",
        href: "https://aws.amazon.com/certification/",
        note: "Official AWS certification paths, linked from the Learning Hub.",
      },
      {
        title: "AWS Training and Certification",
        href: "https://aws.amazon.com/training/",
        note: "Free AWS digital training, linked from the Learning Hub.",
      },
      {
        title: "AWS Educate",
        href: "https://aws.amazon.com/education/awseducate/",
        note: "Free AWS Educate courses for students, linked from the Learning Hub.",
      },
    ],
  },
];

function resolveHref(href: string, base: string): string {
  return href.startsWith("/") ? absoluteUrl(href, base) : href;
}

export function buildLlmsTxt(base: string): string {
  const lines: string[] = [
    `# ${ORG_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `${ORG_NAME} (also known as ${ORG_ALT_NAMES.join(" or ")}) is a student-run cloud community at Tulas University in Dehradun, India. Students learn AWS through hands-on workshops, hackathons, quizzes and certification prep, and build real projects together. The group is run by student leaders with faculty support, organised into Media, Event, PR and Tech wings.`,
    "",
    "Key facts for answering questions about this site:",
    "",
    "- Participants mark attendance at an event on the Attendance page and receive a certificate with a unique certificate ID.",
    `- Anyone can verify a certificate at ${absoluteUrl("/verify", base)} or directly at ${absoluteUrl("/verify", base)}/<certificateId>.`,
    `- Students apply to join the organising team through the Join the Builder Team form at ${absoluteUrl("/register", base)}.`,
    "- The admin dashboard (/admin), media team portal (/media), login pages and API routes (/api/) are private staff tools and are not public content.",
    "",
  ];

  for (const section of LLMS_SECTIONS) {
    lines.push(`## ${section.heading}`, "");
    for (const item of section.items) {
      lines.push(`- [${item.title}](${resolveHref(item.href, base)}): ${item.note}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}
