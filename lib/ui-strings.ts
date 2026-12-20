// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
 billingMonthly: "Monthly", billingYearly: "Yearly", billingPeriod: "Team billing period", annualTerms: "Save 17% · Billed $224.50 yearly", choosePlan: "Choose this plan",
 comingSoon: "Coming soon", checkoutUnavailable: "Paid checkout is not connected yet. You can still create and send a free card.",
 freeCapacity: "Free cards hold 8 signatures", contactSupport: "Contact support",
 aboutFlow: "How a shared card comes together", aboutCreate: "Create", aboutSign: "Sign", aboutPublish: "Publish",
 contactSubject: "Subject", contactRate: "Too many messages. Try again in an hour.", contactEmail: "Reply email", contactMessage: "How can we help?", contactSubmit: "Send message", contactSending: "Sending message…", contactSaved: "Your message was stored. We will reply to the email you supplied.", contactFailed: "Your message could not be stored. Please try again; your text is still here.", contactInvalid: "Enter a valid reply email and a message before sending.",

 recipientLink: "Recipient link", recipientRequired: "Add the recipient link", openCard: "Open card", readError: "This card cannot be opened. Ask the organizer to resend the recipient link.", cardFor: "For", receiptHint: "Let the organiser know you have received your card. Opening this page does not confirm receipt.", confirmReceipt: "Confirm receipt", receiptConfirmed: "Receipt confirmed.", receiptError: "Receipt could not be confirmed. Please try again.",

 manageError: "The action could not be completed. Check your link and try again. Your card has not been cleared.", loading: "Loading…", reviewCard: "Review my card", cardStatus: "Card status", receiptYes: "Recipient confirmed receipt", receiptNo: "Receipt not confirmed", confirmManage: "I confirm the selected action. Publishing freezes the messages; deleting cannot be undone.", removeMessage: "Remove message", closeCard: "Close signing", publishCard: "Publish card", rotateSigning: "Replace signing link", deleteCard: "Delete card", generatedLink: "New sharing link", open: "Open for signatures", closed: "Signing closed", published: "Published",

 skip: "Skip to content", menu: "Menu", createTitle: "Create your group card", groupSize: "Expected signatures", recipientHint: "Who is the card for?", needRecipient: "Add a recipient name", plus: "Personal", expected: "expected signatures", saving: "Saving your card…", shareWarning: "Anyone with this link can sign and forward it to others.", copySigning: "Copy signing link", openManagement: "Open card management", managementWarning: "Save your private management link before you leave. Never share it. Anyone with it can control this card.", copyError: "Could not copy. Select the link and copy it manually.", more: "More options",

  activeCard: "You can have only one unpublished free card at a time. Use the private management link you saved to open your existing card on the management page:",
  publishFirst: "When you’re ready, publish that card before creating another.",
  createRate: "Too many card requests. Please wait and try again later.",
  createInvalid: "Check the recipient name, expected signatures (1–50), cover and optional prompt (up to 500 characters), then submit again.",
  createNetwork: "We lost contact with the card service. Your card may already exist. Check your connection, then try again on this page without changing your details.",
  copyPrivate: "Copy private management link",
  privateCopied: "Private link copied. Save it somewhere safe, not in the group chat.",
  privateCopyError: "To copy manually, right-click or press and hold Open card management and choose Copy link.",
  signRequired: "Add the signing link, your name and a message.",
  signFailed: "Your message was not saved. Check the signing link or ask the organiser whether the card is still open. Your message is still here.",
  signSaved: "Your message is on the card",
  signSavedHint: "The organiser can now include your message in the finished card.",
  signLinkHint: "Paste the signing link from your organiser",
  signName: "Your name",
  signNameHint: "How you want to sign the card",
  signMessage: "Your message",
  signMessageHint: "Write something they will want to keep",
  signSave: "Add my message",
  signSaving: "Saving your message…",
  faqTitle: "Frequently asked questions",
  exampleRecipient:"Maya", tryCard:"Try a fictional farewell for Maya", recipient: "Recipient name", groupsize: "Expected signatures", cover: "Cover", prompt: "Message prompt", warm: "Warm", sage: "Sage", navy: "Navy", create: "Create my card", addRecipient: "Add a recipient name", creating: "Creating your card…", invalidSize: "Enter a whole number from 1 to 50.", createError: "The card service could not confirm both links. Try again later on this page without changing your details.", signingLink: "Signing link", managementLink: "Management link", copy: "Copy", copied: "Copied", free: "Free", personal: "Personal", pro: "Pro", sample: "Sample card", for: "For", sampleMessage: "Thank you for everything. Wishing you all the best!", example: "Fictional example", moreOptions: "More options", linkHint: "Anyone with the signing link can add a message. Keep the management link private.", ready: "Your shared card is ready", signatureLimit: "signatures", management: "Manage card",
  // toolStart: "Start",
  // toolErrorTooLarge: "This file is over {limit}. Trim it or pick a smaller one.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
