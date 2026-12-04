export const PRODUCT_GROUPS = [
  {
    id: "promising",
    title: "Most Promising",
    subtitle: "High differentiation, high perceived value, and strong organic demand when tailored to a specific audience.",
    badgeColor: "bg-emerald-500/20 text-emerald-400 border-emerald-500/40",
    icon: "🌟",
  },
  {
    id: "conditional",
    title: "More Conditional",
    subtitle: "Viable under specific conditions (originality, continuous uptime, verified task utility, or localized compliance).",
    badgeColor: "bg-amber-500/20 text-amber-400 border-amber-500/40",
    icon: "⚠️",
  },
] as const;

export const PRODUCT_CATEGORIES = [
  {
    id: "niche_automation",
    name: "Niche Software & Automation",
    shortName: "Software & Automation",
    icon: "🤖",
    group: "promising",
    groupLabel: "Most Promising",
    badgeColor: "bg-emerald-500/20 text-emerald-400 border-emerald-500/40",
    description: "Small tools, bots, and scripts that remove repetitive work.",
    sellerGuidance: "Small tools, bots, and scripts can be valuable when they remove repetitive work. Build for a specific customer type and provide setup help, updates, and reliable support.",
  },
  {
    id: "business_systems",
    name: "Practical Business Systems",
    shortName: "Business Systems",
    icon: "🗂️",
    group: "promising",
    groupLabel: "Most Promising",
    badgeColor: "bg-sky-500/20 text-sky-400 border-sky-500/40",
    description: "Ready-to-use workflows, spreadsheets, and calculators tailored to real operations.",
    sellerGuidance: "Tailor Notion, Airtable, spreadsheet, or calculator products to a real workflow. Include demo data and clear instructions.",
  },
  {
    id: "learning_products",
    name: "Focused Learning Products",
    shortName: "Learning Products",
    icon: "🎓",
    group: "promising",
    groupLabel: "Most Promising",
    badgeColor: "bg-amber-500/20 text-amber-400 border-amber-500/40",
    description: "Short courses, playbooks, and challenges focused on a concrete, achievable result.",
    sellerGuidance: "Promise a concrete outcome for a defined audience. Include credible examples and actionable exercises; avoid income guarantees.",
  },
  {
    id: "creator_assets",
    name: "Creator Assets",
    shortName: "Creator Assets",
    icon: "🎨",
    group: "promising",
    groupLabel: "Most Promising",
    badgeColor: "bg-purple-500/20 text-purple-400 border-purple-500/40",
    description: "Editing presets, design kits, sound packs, and social content packs for creators.",
    sellerGuidance: "Organize assets clearly, state tool compatibility, and target a defined style or niche.",
  },
  {
    id: "cohorts_coaching",
    name: "Cohorts & Coaching",
    shortName: "Cohorts & Coaching",
    icon: "👥",
    group: "promising",
    groupLabel: "Most Promising",
    badgeColor: "bg-pink-500/20 text-pink-400 border-pink-500/40",
    description: "High-touch cohorts and coaching sessions with feedback and accountability.",
    sellerGuidance: "Provide clear outcomes, schedules, and follow-up plans. Use demonstrable expertise and intake information.",
  },
  {
    id: "license_keys",
    name: "Software License Keys",
    shortName: "License Keys",
    icon: "🔑",
    group: "conditional",
    groupLabel: "More Conditional",
    badgeColor: "bg-orange-500/20 text-orange-400 border-orange-500/40",
    description: "Original, maintained software with clear licensing and support.",
    sellerGuidance: "Only sell original software with clear licensing, support, and update terms.",
    conditionalNotice: "⚠️ Software license keys must be original and maintained by the seller.",
  },
  {
    id: "saas_access",
    name: "Paid Web-App Access / SaaS",
    shortName: "Web App / SaaS",
    icon: "💻",
    group: "conditional",
    groupLabel: "More Conditional",
    badgeColor: "bg-cyan-500/20 text-cyan-400 border-cyan-500/40",
    description: "Recurring web applications with ongoing service and customer support.",
    sellerGuidance: "Ensure uptime, billing, automated provisioning, maintenance, and responsive support.",
    conditionalNotice: "⚠️ Paid web-app access requires reliable uptime and active customer support.",
  },
  {
    id: "ai_prompts",
    name: "Prompt Packs & AI Workflows",
    shortName: "Prompt Packs & GPTs",
    icon: "✨",
    group: "conditional",
    groupLabel: "More Conditional",
    badgeColor: "bg-violet-500/20 text-violet-400 border-violet-500/40",
    description: "Task-specific prompt packs and AI workflows with tested examples.",
    sellerGuidance: "Document the exact task, variables, examples, and limitations. Avoid generic prompt dumps.",
    conditionalNotice: "⚠️ Prompt packs must improve a concrete task with verified examples.",
  },
  {
    id: "tax_calculators",
    name: "GST & Invoice Calculators",
    shortName: "Tax & Calculators",
    icon: "📑",
    group: "conditional",
    groupLabel: "More Conditional",
    badgeColor: "bg-yellow-500/20 text-yellow-400 border-yellow-500/40",
    description: "Localized tax and invoice calculators with jurisdiction and maintenance terms.",
    sellerGuidance: "State the jurisdiction, year, formulas, update policy, and verification limitations.",
    conditionalNotice: "⚠️ Tax rules vary. Display a professional-verification disclaimer.",
  },
] as const;

export type ProductTypeMeta = {
  value: string;
  label: string;
  icon: string;
  categoryId: string;
  category: string;
  group: "promising" | "conditional";
  groupLabel: string;
  deliveryType: string;
  sellerTip: string;
  description: string;
  conditionalNotice?: string;
};

export const PRODUCT_TYPE_OPTIONS: readonly ProductTypeMeta[] = [
  { value: "bot", label: "Bot / Automation Script", icon: "🤖", categoryId: "niche_automation", category: "Niche Software & Automation", group: "promising", groupLabel: "Most Promising", deliveryType: "Script ZIP / GitHub Repository Link", sellerTip: "Build for a specific persona and document setup, permissions, and updates.", description: "Custom automation bot or script for an operational workflow." },
  { value: "lead_tool", label: "Lead Follow-up Tool", icon: "📬", categoryId: "niche_automation", category: "Niche Software & Automation", group: "promising", groupLabel: "Most Promising", deliveryType: "Tool Script / Webhook Setup ZIP", sellerTip: "Include email templates, trigger instructions, and a quickstart video.", description: "Automated sales follow-up and lead pipeline tool." },
  { value: "mod_bot", label: "Community Moderation Bot", icon: "🛡️", categoryId: "niche_automation", category: "Niche Software & Automation", group: "promising", groupLabel: "Most Promising", deliveryType: "Bot Script / Server Invite Configuration", sellerTip: "Explain Discord, Telegram, or Slack permissions and rule setup.", description: "Community spam protection, moderation, and role automation." },
  { value: "data_cleanup", label: "Data Cleanup & Reporting Tool", icon: "🧹", categoryId: "niche_automation", category: "Niche Software & Automation", group: "promising", groupLabel: "Most Promising", deliveryType: "Python / JS / CLI Tool ZIP", sellerTip: "Include sample datasets, command examples, and error logging.", description: "Tool for cleaning data and generating reports." },
  { value: "system", label: "Notion / Airtable System", icon: "🗂️", categoryId: "business_systems", category: "Practical Business Systems", group: "promising", groupLabel: "Most Promising", deliveryType: "Notion / Airtable Duplicate Link", sellerTip: "Include demo data and a walkthrough for a real workflow.", description: "Operational workspace for repeatable business execution." },
  { value: "spreadsheet", label: "Practical Spreadsheet Model", icon: "📊", categoryId: "business_systems", category: "Practical Business Systems", group: "promising", groupLabel: "Most Promising", deliveryType: "Google Sheets Copy Link / Excel File", sellerTip: "Target a profession or business workflow and document the assumptions.", description: "Financial, cash flow, or unit economics spreadsheet." },
  { value: "business_calculator", label: "Operational Workflow Calculator", icon: "🧮", categoryId: "business_systems", category: "Practical Business Systems", group: "promising", groupLabel: "Most Promising", deliveryType: "Interactive Spreadsheet / Embed Link", sellerTip: "Solve one frequent calculation and explain every input clearly.", description: "Ready-to-use calculator for operational decisions." },
  { value: "ebook", label: "Focused Playbook & Ebook", icon: "📚", categoryId: "learning_products", category: "Focused Learning Products", group: "promising", groupLabel: "Most Promising", deliveryType: "PDF / ePub Document", sellerTip: "Promise one concrete achievement for a specific audience.", description: "Actionable playbook or focused digital guide." },
  { value: "course", label: "Full Video Course", icon: "🎓", categoryId: "learning_products", category: "Focused Learning Products", group: "promising", groupLabel: "Most Promising", deliveryType: "Curated Video Curriculum", sellerTip: "Use concise modules, case studies, and practical exercises.", description: "Multi-chapter structured video course." },
  { value: "mini_course", label: "Short Course / Mini-Course", icon: "🎬", categoryId: "learning_products", category: "Focused Learning Products", group: "promising", groupLabel: "Most Promising", deliveryType: "Bite-Sized Video Masterclass", sellerTip: "Keep it focused and teach one practical skill.", description: "Focused short video course." },
  { value: "challenge", label: "Goal Challenge Program", icon: "🚀", categoryId: "learning_products", category: "Focused Learning Products", group: "promising", groupLabel: "Most Promising", deliveryType: "Daily Action Plan PDF & Checklist", sellerTip: "Provide clear milestones and accountability prompts.", description: "Structured multi-day challenge program." },
  { value: "video_pack", label: "Video Editing & LUT Pack", icon: "🎞️", categoryId: "creator_assets", category: "Creator Assets", group: "promising", groupLabel: "Most Promising", deliveryType: "Color LUTs / Motion Graphic Presets ZIP", sellerTip: "State tool compatibility and include before-and-after samples.", description: "Editing presets, LUTs, transitions, and templates." },
  { value: "design_pack", label: "Design Kit & Asset Pack", icon: "🎨", categoryId: "creator_assets", category: "Creator Assets", group: "promising", groupLabel: "Most Promising", deliveryType: "Figma Link / Vector Asset Bundle ZIP", sellerTip: "Target a specific aesthetic or audience.", description: "UI components, icons, illustrations, and design systems." },
  { value: "audio_pack", label: "Sound Pack & Audio Kit", icon: "🎧", categoryId: "creator_assets", category: "Creator Assets", group: "promising", groupLabel: "Most Promising", deliveryType: "Lossless Audio WAV/MP3 Archive", sellerTip: "Tag BPM and keys and clarify commercial usage rights.", description: "Sound effects, stems, stingers, and music loops." },
  { value: "content_pack", label: "Social Content Pack", icon: "📣", categoryId: "creator_assets", category: "Creator Assets", group: "promising", groupLabel: "Most Promising", deliveryType: "Canva / PSD / Notion Content Calendar", sellerTip: "Target a creator niche with tailored formats and hooks.", description: "Templates, hooks, carousel slides, and publishing schedules." },
  { value: "cohort", label: "Live Cohort Program", icon: "👥", categoryId: "cohorts_coaching", category: "Cohorts & Coaching", group: "promising", groupLabel: "Most Promising", deliveryType: "Live Session Calendar & Workshop Access", sellerTip: "Provide a clear schedule, outcomes, and feedback process.", description: "Interactive cohort-based learning and workshops." },
  { value: "coaching", label: "1-on-1 Coaching Session", icon: "🧠", categoryId: "cohorts_coaching", category: "Cohorts & Coaching", group: "promising", groupLabel: "Most Promising", deliveryType: "Calendar Booking Link (Cal.com / Calendly)", sellerTip: "Use an intake form and send an action plan after the session.", description: "Personalized advisory or coaching call." },
  { value: "software", label: "Software License Key", icon: "🧩", categoryId: "license_keys", category: "Software License Keys", group: "conditional", groupLabel: "More Conditional", deliveryType: "License Activation Key & Download", sellerTip: "Document licensing terms, seats, updates, and support.", conditionalNotice: "⚠️ Software must be original and actively maintained by you.", description: "License and download access for original software." },
  { value: "saas", label: "Paid Web-App Access / SaaS", icon: "💻", categoryId: "saas_access", category: "Paid Web-App Access / SaaS", group: "conditional", groupLabel: "More Conditional", deliveryType: "Web App URL & Account Credentials", sellerTip: "Ensure uptime, provisioning, billing, and customer support.", conditionalNotice: "⚠️ Web app access requires reliable uptime and active support.", description: "Hosted web application or micro-SaaS." },
  { value: "prompt", label: "Prompt Pack & AI Workflow", icon: "✨", categoryId: "ai_prompts", category: "Prompt Packs & AI Workflows", group: "conditional", groupLabel: "More Conditional", deliveryType: "Interactive Prompt Guide / Custom GPT Link", sellerTip: "Include verified examples, variable inputs, and instructions.", conditionalNotice: "⚠️ Generic prompt dumps are not allowed.", description: "Task-specific prompt sequences and AI workflows." },
  { value: "tax_calculator", label: "GST & Invoice Calculator", icon: "📑", categoryId: "tax_calculators", category: "GST & Invoice Calculators", group: "conditional", groupLabel: "More Conditional", deliveryType: "Calculator Spreadsheet / Interactive Web Tool", sellerTip: "State the jurisdiction, year, formulas, and update policy.", conditionalNotice: "⚠️ Include a disclaimer requiring professional verification.", description: "Localized tax or invoice calculator." },
] as const;

export const UNIQUE_PRODUCT_TYPE_OPTIONS = PRODUCT_TYPE_OPTIONS;
export const PRODUCT_TYPE_SET: Set<string> = new Set(
  PRODUCT_TYPE_OPTIONS.map((option) => option.value)
);

export function getProductTypeMeta(
  type: string | null | undefined
): ProductTypeMeta {
  const found = PRODUCT_TYPE_OPTIONS.find((option) => option.value === type);
  if (found) return found;

  const cleanLabel = (type ?? "Product")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());

  return {
    value: type ?? "product",
    label: cleanLabel,
    icon: "📦",
    categoryId: "learning_products",
    category: "Digital products",
    group: "promising",
    groupLabel: "Most Promising",
    deliveryType: "Digital Download / External Link",
    sellerTip: "Provide clear documentation and deliver high value to your buyers.",
    description: "Digital product listed on Ailexity Market.",
  };
}

export function getCategoryMeta(categoryId: string | null | undefined) {
  if (!categoryId) return undefined;
  const normalized = categoryId.toLowerCase();
  return PRODUCT_CATEGORIES.find(
    (category) =>
      category.id.toLowerCase() === normalized ||
      category.name.toLowerCase() === normalized ||
      category.shortName.toLowerCase() === normalized
  );
}

export function getPromisingCategories() {
  return PRODUCT_CATEGORIES.filter((category) => category.group === "promising");
}

export function getConditionalCategories() {
  return PRODUCT_CATEGORIES.filter((category) => category.group === "conditional");
}
