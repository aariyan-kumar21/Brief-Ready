import type { Question, Topic } from "./types";

/** `words` finds the item in a message, so it is not suggested when the client already mentioned it. */
type Entry = { name: string; topic: Topic; question: string; words: RegExp; first?: boolean };
type Checklist = { label: string; items: Entry[] };

const HOURS = /\b(?:timings?|opening hours|open(?:ing)? times?|working hours|address|location|branch(?:es)?|google maps?|(?:two|three|four|five|\d+) (?:\w+ )?(?:outlets|branches|clinics|salons|parlou?rs|restaurants))\b/i;
const WHATSAPP = /\bwhats ?app\b/i;
const REVIEWS = /\b(?:reviews?|testimonials?|ratings?)\b/i;
const FAQ = /\b(?:faqs?|common questions|frequently asked)\b/i;
const ABOUT = /\b(?:about (?:us|me|page)|our (?:story|history|team)|my story|who (?:we are|i am))\b/i;
const BLOG = /\b(?:blogs?|articles?|journal)\b/i;

// The questions come from a study of 25 real websites: docs/Website-Research.md. `first` marks the items to ask first.
export const CHECKLISTS = {
  restaurant: {
    label: "Restaurant",
    items: [
      { name: "Menu", first: true, topic: "pages", question: "Will the menu be text on the page or a PDF, should it show prices, and who will update it?", words: /\b(?:menus?|what we (?:serve|offer|sell))\b/i },
      { name: "Table booking", first: true, topic: "features", question: "Do you want table booking? If yes, by form, WhatsApp, phone or a booking app?", words: /\b(?:reserv\w+|(?:book\w*|table)[^.,;\n]{0,12}\b(?:tables?|book\w*)|bookings?)\b/i },
      { name: "Online ordering", first: true, topic: "features", question: "Should people order food on your website, or go to Swiggy, Zomato or WhatsApp?", words: /\b(?:order\w*|deliver\w*|takeaway|swiggy|zomato)\b/i },
      { name: "Opening hours and location", first: true, topic: "content", question: "What are your opening hours, address and phone number, and do you want a map?", words: HOURS },
      { name: "Food photos", first: true, topic: "content", question: "Do you have good photos of the food and the place, or do they need to be taken?", words: /\b(?:photos?|pics?|pictures?|images?|gallery)\b/i },
      { name: "Your story", first: true, topic: "pages", question: "Do you want a page about your restaurant and its story?", words: ABOUT },
      { name: "Several branches", topic: "pages", question: "Do you have more than one branch? Does each need its own menu and hours?", words: /\b(?:branches|outlets|locations)\b/i },
      { name: "Events and catering", topic: "features", question: "Do you take private events, large groups or catering orders?", words: /\b(?:events?|part(?:y|ies)|catering|banquet)\b/i },
      { name: "Diet labels", topic: "content", question: "Should dishes be marked as veg, vegan, Jain or with allergy details?", words: /\b(?:veg|vegan|vegetarian|jain|halal|allerg\w+)\b/i },
      { name: "WhatsApp", topic: "features", question: "Should people be able to message you on WhatsApp?", words: WHATSAPP },
      { name: "Common questions", topic: "content", question: "Do customers often ask the same things, such as parking or pets?", words: FAQ },
    ],
  },
  shop: {
    label: "Online shop",
    items: [
      { name: "Products", first: true, topic: "content", question: "How many products do you have, in which categories, and who will add their photos, prices and details?", words: /\b(?:\d+|few|many) (?:\w+ )?(?:products?|items?)\b|\bcategor\w+/i },
      { name: "Payments", first: true, topic: "features", question: "Which payments do you want: UPI, cards, cash on delivery? Do you already have a payment account?", words: /\b(?:pay\w*|upi|cards?|cash on delivery|cod|razorpay)\b/i },
      { name: "Delivery", first: true, topic: "features", question: "Where do you deliver, what does delivery cost, and is it free above some amount?", words: /(?<!\bcash on )\b(?:deliver\w*|shipping|ship)\b/i },
      { name: "Returns", first: true, topic: "constraints", question: "Can customers return or exchange items, and within how many days?", words: /\b(?:returns?|refunds?|exchanges?)\b/i },
      { name: "Product choices", first: true, topic: "features", question: "Do products come in sizes, colours or packs?", words: /\b(?:sizes?|colou?rs|variants?|packs?)\b/i },
      { name: "Stock", first: true, topic: "features", question: "Should the website track stock and show when something is sold out?", words: /\b(?:stock|inventory|sold out)\b/i },
      { name: "Order tracking", first: true, topic: "features", question: "How should customers follow their order after paying?", words: /\btrack\w*\b/i },
      { name: "Customer accounts", topic: "features", question: "Do customers need an account, or can they order as a guest?", words: /\b(?:accounts?|log ?in|sign ?up|guest)\b/i },
      { name: "Product reviews", topic: "features", question: "Should customers be able to leave reviews?", words: REVIEWS },
      { name: "Search and filters", topic: "features", question: "Do you have enough products to need search and filters?", words: /\b(?:search|filters?)\b/i },
      { name: "Discounts", topic: "features", question: "Will you use discount codes or sales?", words: /\b(?:discounts?|coupons?|promo\w*|offers)\b/i },
      { name: "Bulk or gift orders", topic: "features", question: "Do you take bulk, company or gift orders?", words: /\b(?:bulk|wholesale|corporate|gift\w*)\b/i },
      { name: "WhatsApp", topic: "features", question: "Should customers be able to ask questions on WhatsApp?", words: WHATSAPP },
    ],
  },
  portfolio: {
    label: "Portfolio",
    items: [
      { name: "Goal", first: true, topic: "deliverable", question: "What should visitors do: hire you, offer you a job, or just see your work?", words: /\b(?:hire|hiring|jobs?|get (?:more )?(?:clients|work)|freelance work|enquir\w+)\b/i },
      { name: "Work to show", first: true, topic: "content", question: "How many projects do you want to show, and do you have the pictures or links ready?", words: /\b(?:projects?|(?:my|our|his|her) (?:\w+ )?(?:work|photos|designs|logos|paintings|art|collections?|videos|reels|tracks))\b/i },
      { name: "Project details", first: true, topic: "pages", question: "Should each project have its own page with a story, or only pictures?", words: /\b(?:case stud(?:y|ies)|project (?:pages?|details?)|(?:page|story) for each)\b/i },
      { name: "About you", first: true, topic: "pages", question: "What should the About page say, and do you have a photo of yourself?", words: ABOUT },
      { name: "Contact", first: true, topic: "features", question: "How should people contact you: email, form or WhatsApp?", words: /\b(?:contact|e-?mail me|whats ?app|call me)\b/i },
      { name: "Permission", first: true, topic: "constraints", question: "Are you allowed to show all this work in public?", words: /\b(?:permission|nda|confidential)\b/i },
      { name: "Groups of work", topic: "pages", question: "Should your work be sorted into groups, such as weddings or logos?", words: /\b(?:categor\w+|sorted|sections for)\b/i },
      { name: "Clients and awards", topic: "content", question: "Can we show the names of clients you worked with, or any awards?", words: /\b(?:awards?|past clients|client (?:list|logos))\b/i },
      { name: "Blog", topic: "features", question: "Do you want to write posts, and how often?", words: BLOG },
      { name: "Social media links", topic: "features", question: "Which social media accounts should be linked?", words: /\b(?:instagram|linkedin|behance|dribbble|github|youtube|social media)\b/i },
      { name: "CV", topic: "content", question: "Do you want people to download your CV?", words: /\b(?:cv|resume|résumé)\b/i },
      { name: "Testimonials", topic: "content", question: "Do you have reviews from past clients that we can show?", words: REVIEWS },
    ],
  },
  clinic: {
    label: "Clinic",
    items: [
      { name: "Appointments", first: true, topic: "features", question: "Should patients pick a real date and time, or leave their number and get a call back?", words: /\b(?:appointments?|book\w*|time slots?)\b/i },
      { name: "Treatments", first: true, topic: "pages", question: "Which treatments should be listed, and does each need its own page?", words: /\b(?:treatments?|services|procedures?)\b/i },
      { name: "Doctors", first: true, topic: "content", question: "Which doctors should be shown, with what photo, degree and registration number?", words: /\b(?:(?:our|the|all|show\w*|list\w*) (?:\w+ )?(?:doctors?|dentists?|specialists?)|doctors['’]? (?:profiles?|pages?|list))\b/i },
      { name: "Hours and location", first: true, topic: "content", question: "What are the clinic hours and address, and is there more than one clinic?", words: HOURS },
      { name: "Patient privacy", first: true, topic: "constraints", question: "What patient details will the forms collect, and who will be able to see them?", words: /\b(?:privacy|private|confidential|patient (?:data|details|records))\b/i },
      { name: "Fees", topic: "content", question: "Do you want to show consultation fees or treatment prices?", words: /\b(?:fees?|prices?|pricing|charges)\b/i },
      { name: "Patient reviews", topic: "content", question: "Do you have patient reviews, with permission to show them?", words: REVIEWS },
      { name: "Insurance and EMI", topic: "content", question: "Do you accept insurance or let patients pay in parts?", words: /\b(?:insurance|emi|cashless|instal?ments?)\b/i },
      { name: "Common questions", topic: "content", question: "What do patients usually ask before they visit?", words: FAQ },
      { name: "WhatsApp", topic: "features", question: "Should patients be able to message you on WhatsApp?", words: WHATSAPP },
      { name: "Emergency care", topic: "content", question: "Do you handle emergencies, and which number should people call?", words: /\b(?:emergenc\w+|24 ?x ?7|24 hours)\b/i },
      { name: "Health articles", topic: "content", question: "Do you want health articles, and which doctor will check them?", words: BLOG },
    ],
  },
  salon: {
    label: "Salon",
    items: [
      { name: "Booking", first: true, topic: "features", question: "Should customers book a real time slot, or send a request that you confirm?", words: /\b(?:book\w*|appointments?|time slots?)\b/i },
      { name: "Services", first: true, topic: "content", question: "Which services do you offer: hair, skin, nails, makeup, bridal, men?", words: /\b(?:services|haircuts?|facials?|manicures?|treatments?)\b/i },
      { name: "Prices", first: true, topic: "content", question: "Should prices be shown, and do they change with the stylist or hair length?", words: /\b(?:prices?|pricing|rates?|rate card)\b/i },
      { name: "Hours and location", first: true, topic: "content", question: "What are your opening hours and address, and do you have more than one salon?", words: HOURS },
      { name: "Cancellation rules", first: true, topic: "constraints", question: "Do you take a deposit, and what happens if someone cancels or does not come?", words: /\b(?:cancel\w*|deposits?|no.?shows?)\b/i },
      { name: "Choice of stylist", topic: "features", question: "Can customers choose their stylist, and should the team be shown?", words: /\b(?:stylists?|(?:their|a|our) (?:barbers?|team)|artists?)\b/i },
      { name: "Bridal packages", topic: "content", question: "Do you offer bridal or wedding packages?", words: /\b(?:brid\w+|weddings?)\b/i },
      { name: "Offers and membership", topic: "features", question: "Do you have offers, memberships or a rewards plan?", words: /\b(?:offers|discounts?|memberships?|rewards?|loyalty)\b/i },
      { name: "Gift cards", topic: "features", question: "Do you want to sell gift cards online?", words: /\bgift\b/i },
      { name: "Photo gallery", topic: "content", question: "Do you have photos of your work, with permission to show them?", words: /\b(?:gallery|photos?|pictures?|pics?|before and after)\b/i },
      { name: "Customer reviews", topic: "content", question: "Do you want to show customer reviews?", words: REVIEWS },
      { name: "Products for sale", topic: "features", question: "Do you also want to sell products online?", words: /\bproducts?\b/i },
      { name: "WhatsApp", topic: "features", question: "Should customers be able to book or ask on WhatsApp?", words: WHATSAPP },
    ],
  },
  general: {
    label: "Any other business",
    items: [
      { name: "Main goal", first: true, topic: "deliverable", question: "What is the one thing visitors should do: call, book, buy or read?", words: /\b(?:so that|goal|purpose|more (?:customers|members|clients|leads))\b/i },
      { name: "Services or products", first: true, topic: "content", question: "What do you offer, and should prices be shown?", words: /\b(?:services|products?|prices?|pricing|classes|courses|plans)\b/i },
      { name: "Contact", first: true, topic: "features", question: "How should people reach you: phone, form, email or WhatsApp?", words: /\b(?:contact|whats ?app|call (?:us|me)|enquir\w+)\b/i },
      { name: "Hours and location", first: true, topic: "content", question: "Do people visit you? If yes, what are the address and opening hours?", words: HOURS },
      { name: "Booking or payment", first: true, topic: "features", question: "Do people need to book or pay on the website?", words: /\b(?:book(?:ings?)?|appointments?|pay(?:ments?)?|donat\w+|buy|sell|register|registration)\b/i },
      { name: "About you", topic: "pages", question: "What should the website say about you or your team?", words: ABOUT },
      { name: "Proof", topic: "content", question: "Do you have reviews, photos of your work or awards to show?", words: /\b(?:reviews?|testimonials?|awards?|success stories|gallery)\b/i },
      { name: "Updates", topic: "responsibilities", question: "Who will change the content after the website is live?", words: /\b(?:updat\w+|maintain\w*|maintenance|admin panel|edit it)\b/i },
    ],
  },
} satisfies Record<string, Checklist>;

export type Kind = keyof typeof CHECKLISTS;
export const KINDS = Object.keys(CHECKLISTS) as Kind[];

/** Words that point to each kind of business. `weak` words also turn up in other kinds, so one of them alone is not enough. */
const NAMES: Partial<Record<Kind, { strong: string; weak: string }>> = {
  restaurant: {
    strong: "restaurants?|caf[eé]s?|coffee shops?|tea shops?|baker(?:y|ies)|cloud kitchens?|bistro|dhaba|diner|pizzeria|food (?:trucks?|courts?|outlets?|stalls?)|tiffin|mess|ice cream|fine dining|we (?:do|offer) catering|sweet shops?|(?:food|snack|momo|chaat) (?:joint|corner|stall)|juice (?:bar|shop|centre)|caterers?|catering (?:business|company|service)|(?:dinner|lunch|table) (?:bookings?|reservations?)|(?:order|serve|sell)\\w* (?:\\w+ )?food|swiggy|zomato",
    weak: "food|menu|dine|dishes|cuisine|chefs?|we serve|biryani|thalis?|meals?|dosas?|pizzas?|burgers?|cakes?|sweets|snacks|desserts?|coffee|eat|dinner|lunch|kitchen|bar|flavou?rs|tables?",
  },
  shop: {
    strong: "e-?commerce|online (?:shop|store)s?|(?<!(?:coffee|tea|barber|repair|sweet|juice) )shops?|stores?|boutique|clothing brand|(?:jewell?ery|fashion|skincare|furniture) (?:brand|business|store)|add to cart|(?:customers|people|they|users|anyone) (?:can |could |should |will |to )?(?:be able to )?(?:buy|shop)|(?:want|site|website|app|place|page|start|online) (?:\\w+ )?to (?:start )?sell(?:ing)?|we sell|i sell|(?:customers|people) (?:\\w+ )?(?:can |to )?order our|(?:choose|pick|select) (?:the |their |a )?(?:size|colou?r)|(?:sell|buy)\\w* (?:[\\w']+ ){0,4}online",
    weak: "sell(?:ing)?|buy|products?|cart|shopping|deliver\\w*|ship|cash on delivery|handloom|handmade|custom|orders?",
  },
  portfolio: {
    strong: "portfolios?|photographers?|personal (?:web)?site|resume|résumé|cv|i(?:['’]?m| am) (?:an? )?(?:(?!makeup)\\w+ ){0,2}(?:dancer|choreographer|designer|illustrator|artist|architect|editor|animator|writer|producer|musician|singer|model|developer|filmmaker)|website for myself|(?:show|display)\\w* (?:off )?my (?:\\w+ )?(?:work|art|designs?|projects?|paintings?|reels|photos?|videos?)|hire me",
    weak: "my work|my (?:collections?|tracks|music|designs?|paintings?|poems|writing|films|sketches|skills)|looking for (?:clients|work|a job)|case studies|freelanc\\w+|designer|illustrator|artist|architect|editor|animator|writer|producer|musician|singer|model|developer|reels|student",
  },
  clinic: {
    strong: "clinics?|hospitals?|dentists?|physiotherap\\w+|dermatologists?|surgeons?|p(?:a)?ediatricians?|gyna?ecologists?|psychologists?|counsell\\w+|dieti[ct]ians?|nutritionists?|child specialist|skin specialist|therapists?|homeopath\\w*|ayurved\\w*|diagnostic (?:centre|center|lab)|our doctors|i am a doctor",
    weak: "patients?|doctors?|dr|dental|treatments?|medical|opd|consultations?",
  },
  salon: {
    strong: "salons?|(?<!(?:cream|pizza|tattoo|dessert|funeral) )parlou?rs?|barbers?(?: shops?)?|spas?|hairdressers?|makeup artists?|(?:nail|hair|beauty|makeup) (?:studio|bar|lounge)s?",
    weak: "bridal|haircuts?|hair|facials?|stylists?|nails?|makeup|grooming|beautician",
  },
};
const count = (text: string, words: string) => text.match(new RegExp(`\\b(?:${words})\\b`, "gi"))?.length ?? 0;

/** The kind of business the client writes about, worked out with word matching and no AI. "general" when none fits. */
export function findKind(message: string): Kind {
  let best: Kind = "general";
  let top = 1;
  for (const kind of KINDS) {
    const names = NAMES[kind];
    if (!names) continue;
    // "my shop" or "for our dental clinic" says what the business is. Other mentions may be about its customers or neighbours.
    const own = count(message, `(?:my|our)\\s+(?:[\\w-]+\\s+){0,2}?(?:${names.strong})`);
    const points = own * 3 + Math.min(count(message, names.strong), 2) * 2 + Math.min(count(message, names.weak), 2);
    if (points > top) [best, top] = [kind, points];
  }
  return best;
}

/** A logo or a poster needs no opening hours, so requests for one get no list. */
const OTHER_WORK = /\b(?:design|make|create|edit|print|need|want)\w*\s+(?:me\s+)?(?:an?\s+|some\s+|my\s+|the\s+)?(?:\w+\s+)?(?:logos?|posters?|flyers?|brochures?|business cards?|banners?|videos?|packaging)\b/i;
const WEB_WORK = /\b(?:web\w*|sites?|apps?|online|pages?|portal|platform|e-?commerce)\b/i;

export type Suggestion = Question & { name: string; first: boolean };
const SUGGESTED = "suggested-";
export const isSuggested = (q: Pick<Question, "id">) => q.id.startsWith(SUGGESTED);

/** What similar websites usually have and this message never mentions. */
export function suggest(message: string, kind: Kind): Suggestion[] {
  if (OTHER_WORK.test(message) && !WEB_WORK.test(message)) return [];
  const items: Entry[] = CHECKLISTS[kind].items;
  return items.filter((i) => !i.words.test(message)).map(({ name, topic, question, first }) => ({ id: `${SUGGESTED}${kind}-${name}`, topic, text: question, name, first: !!first }));
}

/** Drops picked questions that no longer fit, because the client has mentioned the item since or the kind of business changed. */
export const keepFitting = (asks: Question[], message: string, kind: Kind) => {
  const fitting = new Set(suggest(message, kind).map((s) => s.id));
  return asks.filter((a) => fitting.has(a.id));
};
