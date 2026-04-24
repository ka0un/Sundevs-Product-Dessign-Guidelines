// ── Data ────────────────────────────────────────────────
const colorGroups = [
  {
    title: "Brand / Primary",
    desc: "The dark navy is the cornerstone of all primary interactions. Applied to buttons, navigation, headings, and any element requiring high authority.",
    swatches: [
      { name: "Primary",           hex: "#1D2534", css: "rgba(29,37,52,0.98)",          role: "Primary buttons, nav bg, headings" },
      { name: "Primary Hover",     hex: "#2A3550", css: "#2A3550",                      role: "Hover & active states" },
      { name: "Primary Soft",      hex: "rgba(29,37,52,0.08)", css: "rgba(29,37,52,0.08)", role: "Subtle fills, selections, hover bg" },
      { name: "Primary Contrast",  hex: "#FFFFFF", css: "#FFFFFF",                      role: "Text on primary backgrounds", border: true },
    ]
  },
  {
    title: "Semantic",
    desc: "Semantic colors communicate state and outcome. Always pair a filled variant with a soft background variant to avoid high-contrast fatigue.",
    swatches: [
      { name: "Error",          hex: "hsl(342,68%,51%)",          css: "var(--color-error)",          role: "Destructive actions, validation failure" },
      { name: "Error Soft",     hex: "hsla(342,68%,51%,0.13)",    css: "var(--color-error-soft)",     role: "Error background fill" },
      { name: "Success",        hex: "hsl(160,88%,27%)",          css: "var(--color-success)",        role: "Completion, positive confirmation" },
      { name: "Success Soft",   hex: "hsla(160,88%,27%,0.14)",    css: "var(--color-success-soft)",   role: "Success background fill" },
      { name: "Warning",        hex: "hsl(48,100%,50%)",          css: "var(--color-warning)",        role: "Caution, advisory states" },
      { name: "Warning Soft",   hex: "hsla(48,100%,50%,0.25)",    css: "var(--color-warning-soft)",   role: "Warning background fill" },
    ]
  },
  {
    title: "Neutral",
    desc: "All neutrals are derived from the primary color at varying opacity levels, ensuring harmonious tones that always relate back to brand.",
    swatches: [
      { name: "Background",     hex: "#EEF0F5",              css: "#EEF0F5",                    role: "Page / app background" },
      { name: "Surface",        hex: "#FFFFFF",              css: "#FFFFFF",                    role: "Cards, panels, modals", border: true },
      { name: "Text Primary",   hex: "rgba(29,37,52,0.98)", css: "rgba(29,37,52,0.98)",        role: "Body text, headings" },
      { name: "Text Secondary", hex: "rgba(29,37,52,0.65)", css: "rgba(29,37,52,0.65)",        role: "Labels, supporting text" },
      { name: "Text Tertiary",  hex: "rgba(29,37,52,0.45)", css: "rgba(29,37,52,0.45)",        role: "Placeholders, captions" },
      { name: "Text Disabled",  hex: "rgba(29,37,52,0.28)", css: "rgba(29,37,52,0.28)",        role: "Disabled element text" },
      { name: "Border",         hex: "rgba(29,37,52,0.10)", css: "rgba(29,37,52,0.10)",        role: "Dividers, card outlines" },
      { name: "Border Strong",  hex: "rgba(29,37,52,0.20)", css: "rgba(29,37,52,0.20)",        role: "Input borders, emphasis" },
    ]
  },
];

const typeScale = [
  { size: "XXXL", px: "32px", rem: "2rem",      weight: "800–900", usage: "Display / hero titles" },
  { size: "XXL",  px: "24px", rem: "1.5rem",    weight: "700–800", usage: "Section headings, modal titles" },
  { size: "XL",   px: "20px", rem: "1.25rem",   weight: "600–700", usage: "Card headings, sub-sections" },
  { size: "L",    px: "17px", rem: "1.0625rem", weight: "500–600", usage: "Large body, emphasized text" },
  { size: "M",    px: "15px", rem: "0.9375rem", weight: "400–500", usage: "Body text, default" },
  { size: "S",    px: "14px", rem: "0.875rem",  weight: "400–500", usage: "Labels, helper text" },
  { size: "XS",   px: "12px", rem: "0.75rem",   weight: "400–700", usage: "Captions, badges, metadata" },
];

const spacingData = [
  { tag: "XS", px: "4px",  rem: "0.25rem", pct: 8,  use: "Icon gap, inline tight" },
  { tag: "S",  px: "8px",  rem: "0.5rem",  pct: 18, use: "Between related elements" },
  { tag: "M",  px: "16px", rem: "1rem",    pct: 40, use: "Default padding, gaps" },
  { tag: "L",  px: "24px", rem: "1.5rem",  pct: 60, use: "Card padding, section gaps" },
  { tag: "XL", px: "40px", rem: "2.5rem",  pct: 90, use: "Major layout spacing" },
];

const radiiData = [
  { name: "Small",  token: "--r-s",    value: "5px",   use: "Badges, chips, tags" },
  { name: "Medium", token: "--r-m",    value: "7px",   use: "Buttons, inputs, selects" },
  { name: "Large",  token: "--r-l",    value: "12px",  use: "Cards, panels, modals" },
  { name: "Full",   token: "--r-full", value: "999px", use: "Pills, avatars" },
];

const shadowData = [
  { name: "XS", use: "Hover lift, tooltips",  css: "0 1px 4px -1px rgba(29,37,52,0.18)" },
  { name: "S",  use: "Dropdowns, popovers",   css: "0 2px 8px -1px rgba(29,37,52,0.14), 0 4px 16px -4px rgba(29,37,52,0.08)" },
  { name: "M",  use: "Cards, dialogs",        css: "0 4px 16px -2px rgba(29,37,52,0.16), 0 12px 32px -8px rgba(29,37,52,0.10)" },
  { name: "L",  use: "Modals, overlays",      css: "0 8px 32px -4px rgba(29,37,52,0.20), 0 24px 56px -16px rgba(29,37,52,0.14)" },
];

const sizeData = [
  { tag: "XS", px: "26px", rem: "1.625rem", desc: "Compact/dense UI, tight lists" },
  { tag: "S",  px: "30px", rem: "1.875rem", desc: "Secondary actions, small controls" },
  { tag: "M",  px: "34px", rem: "2.125rem", desc: "Default, buttons, inputs, selects" },
  { tag: "L",  px: "40px", rem: "2.5rem",   desc: "Prominent actions, search bars" },
  { tag: "XL", px: "48px", rem: "3rem",      desc: "Hero CTAs, key actions" },
];

const buttonVariants = [
  { label: "Primary",   cls: "btn-primary",   desc: "Main CTA. One per view." },
  { label: "Secondary", cls: "btn-secondary",  desc: "Alternative, lower-priority." },
  { label: "Tertiary",  cls: "btn-tertiary",   desc: "Inline or low-emphasis." },
  { label: "Error",     cls: "btn-error",      desc: "Destructive / irreversible." },
  { label: "Success",   cls: "btn-success",    desc: "Confirm / complete." },
];

const crudEmployees = [
  { id: 1,  firstName: "Eula",       lastName: "Lane",      email: "eula.lane@jigrormo.ye",        phone: "(762) 526-5961", dob: "1954-11-05", occupation: "Insurance Clerk",              role: "Internal",  important: false },
  { id: 2,  firstName: "Barry",      lastName: "Rodriquez", email: "barry.rodriquez@zun.mm",       phone: "(267) 955-5124", dob: "2013-11-05", occupation: "Mortarman",                    role: "External",  important: false },
  { id: 3,  firstName: "Eugenia",    lastName: "Selvi",     email: "eugenia.selvi@capfad.vn",      phone: "(680) 368-2192", dob: "1973-10-21", occupation: "Beer Coil Cleaner",            role: "External",  important: true  },
  { id: 4,  firstName: "Alejandro",  lastName: "Miles",     email: "alejandro.miles@dec.bn",       phone: "(281) 301-2039", dob: "2013-12-08", occupation: "Scale Attendant",              role: "Internal",  important: false },
  { id: 5,  firstName: "Cora",       lastName: "Tesi",      email: "cora.tesi@bivo.yt",            phone: "(600) 616-7955", dob: "1972-02-05", occupation: "Clinical Audiologist",         role: "Internal",  important: false },
  { id: 6,  firstName: "Marguerite", lastName: "Ishii",     email: "marguerite.ishii@judbilo.gn",  phone: "(882) 813-1374", dob: "1937-11-02", occupation: "Parking Meter Collector",      role: "External",  important: false },
  { id: 7,  firstName: "Mildred",    lastName: "Jacobs",    email: "mildred.jacobs@joraf.wf",      phone: "(642) 665-1763", dob: "1967-06-07", occupation: "Business Unit Manager",        role: "Internal",  important: true  },
  { id: 8,  firstName: "Gene",       lastName: "Goodman",   email: "gene.goodman@kem.tl",          phone: "(383) 458-2132", dob: "2010-04-17", occupation: "Technical Communicator",       role: "External",  important: false },
  { id: 9,  firstName: "Lettie",     lastName: "Bennett",   email: "lettie.bennett@odeter.bb",     phone: "(769) 335-6771", dob: "1959-06-22", occupation: "Correctional Officer Sgt.",    role: "Internal",  important: false },
  { id: 10, firstName: "Mabel",      lastName: "Leach",     email: "mabel.leach@lisohuje.vi",      phone: "(803) 586-8035", dob: "1946-05-29", occupation: "Food Chemist",                 role: "External",  important: false },
];

const navGroups = [
  { label: "Foundation", items: [
    { id: "colors",      label: "Color System" },
    { id: "backgrounds", label: "Backgrounds" },
    { id: "typography",  label: "Typography" },
    { id: "spacing",    label: "Spacing" },
    { id: "radii",      label: "Border Radius" },
    { id: "shadows",    label: "Shadows" },
    { id: "sizes",      label: "Component Sizes" },
  ]},
  { label: "Components", items: [
    { id: "buttons",       label: "Buttons" },
    { id: "inputs",        label: "Input Fields" },
    { id: "badges",        label: "Badges" },
    { id: "notifications", label: "Notifications" },
    { id: "crud",          label: "CRUD / Data Tables" },
  ]},
  { label: "Patterns", items: [
    { id: "layouts",  label: "Grids & Layouts" },
    { id: "dosdonts", label: "Do's & Don'ts" },
  ]},
];

