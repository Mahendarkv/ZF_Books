/**
 * Books' dashboard footer and feedback strings and links, verbatim
 * (zohobooks_web app/i18n/en/*.properties; dashboardfooter.hbs;
 * dashboard-footer-announcements.js; zb-feedback-modal.ts; app-meta.js URLs
 * for a Books India org: homeUrl https://www.zoho.com/in, websiteUrl …/in/books/).
 */

const HOME = 'https://www.zoho.com/in';
const SITE = `${HOME}/books/`;
const ILL = '/illustrations/books/home';

/** The carousel, in Books' order for a Books India org: mobile apps, the
 *  Windows app, the business guides (the "Write Review" slide is server-gated). */
export const FOOTER_SLIDES = {
  mobile: {
    title: 'Account on the go!',
    description: 'Download the Zoho Books app for Android and iOS to manage your finances from anywhere, anytime!',
    phone: `${ILL}/books_mobile_footer.png`,
    qr: `${ILL}/books_mobile_qr.png`,
    qrAlt: 'An image featuring a QR code for downloading the Zoho Books mobile app.',
    learnMore: { label: 'Learn More', href: `${SITE}accounting-mobile-apps/` },
  },
  windows: {
    title: 'Try the Zoho Books Windows App',
    description: "A native Windows app, crafted to simplify your accounting on the desktop using Windows 10's unique features!",
    inlineLink: { label: 'Learn more', href: `${SITE}windows-accounting-app/` },
    art: `${ILL}/books_windows_app.png`,
    badge: `${ILL}/windows-badge.svg`,
    store: 'https://www.microsoft.com/store/apps/9WZDNCRDFD1F?cid=WebAppFooter',
  },
  guides: {
    title: 'New to accounting?',
    description: "We've got you! Our business guides will help you all the way, from accounting basics to best practices!",
    art: `${ILL}/business-guides-2x.png`,
    link: { label: 'Take me there', href: `${HOME}/books/articles` },
  },
};

export const FOOTER_COLUMNS = [
  {
    title: 'Other Zoho Apps',
    links: [
      { label: 'Accounting Software', href: `${HOME}/books/?utm_source=books&utm_medium=footer&utm_campaign=referral` },
      { label: 'Ecommerce Software', href: `${HOME}/commerce/?utm_source=books` },
      { label: 'Expense Reporting', href: `${HOME}/expense/?utm_source=books&utm_medium=footer&utm_campaign=referral` },
      { label: 'Subscription Billing', href: `${HOME}/billing/?utm_source=books&utm_medium=footer&utm_campaign=referral` },
      { label: '100% Free Invoicing Solution', href: `${HOME}/invoice/?utm_source=books&utm_medium=footer&utm_campaign=referral` },
      { label: 'Inventory Management', href: `${HOME}/inventory/?utm_source=zohobooks&utm_medium=footer&utm_campaign=referral` },
      { label: 'CRM & Other Apps', href: `${HOME}/?utm_source=zohobooks&utm_medium=footer&utm_campaign=referral` },
    ],
  },
  {
    title: 'Help & Support',
    links: [
      { label: 'Contact Support' },
      { label: 'Knowledge Base', href: `${SITE}kb/general/` },
      { label: 'Help Documentation', href: `${SITE}help/getting-started/welcome.html` },
      { label: 'Webinar', href: `${SITE}webinars/` },
    ],
  },
  {
    title: 'Quick Links',
    links: [
      { label: 'Getting Started', href: `${SITE}welcome-guide.html` },
      { label: 'Mobile apps', href: `${SITE}accounting-mobile-apps/` },
      { label: 'Add-ons', href: `${SITE}addons/` },
      { label: "What's New?", href: `${SITE}whats-new.html` },
      { label: 'Developers API', href: `${HOME}/books/api/v3/` },
    ],
  },
];

export const FOOTER_HELPLINE = {
  icon: `${ILL}/support-mobile.svg`,
  hours: { before: 'You can directly talk to us every ', strong: 'Mon - Fri • 9:00 AM - 7:00 PM' },
  line: { before: 'Zoho Books India Helpline: ', strong: '18005726671', after: ' (Toll Free)' },
  languages: 'Supported Languages: English, हिन्दी, தமிழ், తెలుగు, മലയാളം, ಕನ್ನಡ, मराठी, ગુજરાતી, বাংলা',
};

export const FOOTER_COPYRIGHT = '© 2026, Zoho Corporation Pvt. Ltd. All Rights Reserved.';

/* ── the feedback strip and dialog ──────────────────────────────────────── */

export const FEEDBACK = {
  strip: 'Love using Zoho Books? Share your feedback with us!',
  cta: 'Share Feedback',
  close: 'Close the feedback banner',
  title: 'Love using Zoho Books? Share your feedback!',
  rate: 'Rate your experience with us',
  reactions: [
    { id: 'better', level: 0, label: 'Could be better', sprite: `${ILL}/sad.png` },
    { id: 'good', level: 1, label: 'Good', sprite: `${ILL}/peace.png` },
    { id: 'excellent', level: 2, label: 'Excellent', sprite: `${ILL}/cool.png` },
  ],
  improve: 'How can we improve your experience?',
  comments: 'Enter your comments',
  likes: 'What do you like about Zoho Books?',
  features: ['Easy to use', 'Features', 'Customization', 'Customer support', 'Affordable', 'Integrations'],
  previous: 'Which software did you use before moving to Zoho Books?',
  selectSoftware: 'Select accounting system',
  enterSoftware: 'Enter the software name',
  /** ACCOUNTING_SOFTWARES_LIST_IN — an India org's list. */
  softwares: ['QuickBooks', 'Wave', 'Tally', 'Odoo', 'Xero', 'SAP', 'Netsuite', 'Busy', 'Marg', 'Vyapar', 'This is my first accounting software', 'Others'],
  consent: 'You can reach out to me to hear more about my experience.',
  submit: 'Submit Feedback',
  cancel: 'Cancel',
  thanks: {
    art: `${ILL}/green-success-tick.svg`,
    title: 'Thank you for your feedback!',
    poor: 'We are here to help improve your experience. We will get in touch with you shortly.',
    withConsent: "We're glad to know you're enjoying Zoho Books. We look forward to connecting with you.",
    withoutConsent: "It's great to know you love using Zoho Books.",
    close: 'Close',
  },
};
