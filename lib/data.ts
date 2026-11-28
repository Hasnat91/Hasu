// Demo catalogue for step 1. In step 2 this file is replaced by database queries.
// Everything here is shaped like the future database rows, so the pages will not need to change much.

export const CATS = ["Dress", "Saree", "Wedding Wear", "Travel Outfit", "Footwear"] as const;
export const CAT_TYPES: Record<string, string[]> = {
  Dress: ["Kamiz", "Gown", "Co-ord set"],
  Saree: ["Saree"],
  "Wedding Wear": ["Lehenga", "Gown"],
  "Travel Outfit": ["Jacket", "Co-ord set", "Gown"],
  Footwear: ["Heels"],
};
export const allTypes = () => [...new Set(Object.values(CAT_TYPES).flat())];
export const COLORS = ["Pink", "Red", "Blue", "Green", "White", "Black", "Gold"];
export const SIZES = ["Free Size", ...Array.from({ length: 15 }, (_, k) => String(34 + k))];
export const CONDS = ["New With Tags", "Like New", "Lightly Worn", "Well Worn"];
export const HUE: Record<string, number> = { Pink: 330, Red: 0, Blue: 215, Green: 150, White: 260, Black: 240, Gold: 42 };

export const DISTRICTS = ["Bagerhat","Bandarban","Barguna","Barishal","Bhola","Bogura","Brahmanbaria","Chandpur","Chapainawabganj","Chattogram","Chuadanga","Cox’s Bazar","Cumilla","Dhaka","Dinajpur","Faridpur","Feni","Gaibandha","Gazipur","Gopalganj","Habiganj","Jamalpur","Jashore","Jhalokathi","Jhenaidah","Joypurhat","Khagrachhari","Khulna","Kishoreganj","Kurigram","Kushtia","Lakshmipur","Lalmonirhat","Madaripur","Magura","Manikganj","Meherpur","Moulvibazar","Munshiganj","Mymensingh","Naogaon","Narail","Narayanganj","Narsingdi","Natore","Netrokona","Nilphamari","Noakhali","Pabna","Panchagarh","Patuakhali","Pirojpur","Rajbari","Rajshahi","Rangamati","Rangpur","Satkhira","Shariatpur","Sherpur","Sirajganj","Sunamganj","Sylhet","Tangail","Thakurgaon"];
export const DHAKA_THANAS = ["Adabor","Badda","Banani","Bangshal","Bimanbandar","Cantonment","Chawkbazar","Dakshinkhan","Darus Salam","Demra","Dhanmondi","Gendaria","Gulshan","Hazaribagh","Jatrabari","Kadamtali","Kafrul","Kalabagan","Khilgaon","Khilkhet","Kotwali","Lalbagh","Mirpur","Mohammadpur","Motijheel","Mugda","New Market","Pallabi","Paltan","Ramna","Rampura","Sabujbagh","Shah Ali","Shahbagh","Sher-e-Bangla Nagar","Shyampur","Sutrapur","Tejgaon","Turag","Uttara East","Uttara West","Uttar Khan","Vatara","Wari"];
export const CTG_THANAS = ["Akbar Shah","Bakalia","Bandar","Bayazid Bostami","Chandgaon","Chawkbazar","Double Mooring","EPZ","Halishahar","Khulshi","Kotwali","Pahartali","Panchlaish","Patenga","Sadarghat"];
export const LOCS = ["Dhaka City", "Chattogram City", ...DISTRICTS];
export const thanaList = (d: string) => (d === "Dhaka City" ? DHAKA_THANAS : d === "Chattogram City" ? CTG_THANAS : null);

// Business rules, copied from the prototype's CFG.
export const CFG = {
  base: 80,
  outsideDhakaFee: 50,
  rentDays: 3,
  bufBefore: 3,
  bufAfter: 2,
  earliest: 5,
  payMin: 15,
  cancelMin: 60,
  commSale: 0.05,
  commRent: 0.08,
  minWd: 10,
  late: 0.2,
  lostDays: 5,
  condPct: [0.7, 0.5, 0.4, 0.3],
  rentPer1000: 200,
  rentDistricts: ["Dhaka City"],
};

export const PAGE_SIZE = 12;
export const PHOTOS_PER_ITEM = 3;

export type Item = {
  id: number;
  name: string;
  cat: string;
  type: string;
  size: string; // display label, e.g. "38" or "36 - 40"
  sizes: string[];
  color: string;
  cond: string;
  orig: number;
  sell: number;
  rent: number;
  booked: number[]; // day offsets from today when a rental starts
  seller: string; // seller slug
  sellerName: string;
  sellerVerified: boolean;
  sellerRating: { avg: number; count: number };
  status: "live" | "pending_approval" | "sold" | "paused";
  feat?: boolean;
  desc?: string;
  photos: string[];
};

export type Seller = { slug: string; name: string; followers: number; verified: boolean; ratingAvg?: number; ratingCount?: number };

export const SELLERS: Seller[] = [
  { slug: "demo-user", name: "Demo User", followers: 0, verified: false },
  { slug: "rima-akter", name: "Rima Akter", followers: 12, verified: true },
  { slug: "rima-akter-1", name: "Rima Akter", followers: 40, verified: false },
  { slug: "sadia-rahman", name: "Sadia Rahman", followers: 7, verified: true },
];

type Row = [string, string, string, string, string, string, number, number, number, number[]?];
// name, category, type, size, colour, condition, original price, sell price, rent price, booked days
const ROWS: Row[] = [
  ["Original Pakistani Kamiz", "Dress", "Kamiz", "38", "Pink", "Like New", 9000, 4500, 1500],
  ["White Bride", "Wedding Wear", "Gown", "40", "White", "Like New", 60000, 40000, 6000, [5]],
  ["Western cherry", "Dress", "Co-ord set", "36", "Red", "Lightly Worn", 5000, 3000, 900],
  ["Banarasi Silk Saree", "Saree", "Saree", "Free Size", "Gold", "Like New", 12000, 6500, 1800, [8]],
  ["Green Jamdani Saree", "Saree", "Saree", "Free Size", "Green", "Lightly Worn", 8000, 4200, 1200],
  ["Embroidered Lehenga", "Wedding Wear", "Lehenga", "38", "Red", "New With Tags", 35000, 22000, 4500, [12]],
  ["Floral Maxi Dress", "Travel Outfit", "Gown", "36", "Blue", "Like New", 4500, 2400, 700],
  ["Black Block Heels", "Footwear", "Heels", "38", "Black", "Lightly Worn", 3500, 1500, 450],
  ["Linen Travel Jacket", "Travel Outfit", "Jacket", "40", "White", "Well Worn", 3000, 1100, 350, [3]],
  ["Teal Party Gown", "Dress", "Gown", "42", "Blue", "Like New", 14000, 7000, 2000],
  ["Velvet Evening Gown", "Dress", "Gown", "40", "Red", "Like New", 16000, 8000, 2200],
  // Extra demo rows so that the list pages have enough items to show pagination.
  ["Pink Georgette Kamiz", "Dress", "Kamiz", "36", "Pink", "Lightly Worn", 6000, 2800, 900],
  ["Royal Blue Katan Saree", "Saree", "Saree", "Free Size", "Blue", "Like New", 15000, 8500, 2200],
  ["Golden Bridal Lehenga", "Wedding Wear", "Lehenga", "40", "Gold", "Like New", 55000, 32000, 7000],
  ["Denim Travel Jacket", "Travel Outfit", "Jacket", "42", "Blue", "Lightly Worn", 4000, 1800, 500],
  ["Red Stiletto Heels", "Footwear", "Heels", "37", "Red", "Like New", 4200, 2200, 600],
  ["Black Co-ord Set", "Dress", "Co-ord set", "38", "Black", "New With Tags", 5500, 3800, 1000],
  ["Muslin Wedding Saree", "Saree", "Saree", "Free Size", "White", "Like New", 22000, 12000, 3000],
  ["Mint Reception Gown", "Wedding Wear", "Gown", "38", "Green", "Lightly Worn", 28000, 14000, 3800],
  ["Pastel Travel Co-ord", "Travel Outfit", "Co-ord set", "36", "Pink", "Like New", 4800, 2600, 750],
  ["Golden Kolhapuri Heels", "Footwear", "Heels", "39", "Gold", "Lightly Worn", 3000, 1300, 400],
  ["Maroon Anarkali Gown", "Dress", "Gown", "40", "Red", "Like New", 11000, 5800, 1600],
  ["Tant Cotton Saree", "Saree", "Saree", "Free Size", "Red", "Well Worn", 3500, 1200, 400],
  ["Ivory Engagement Gown", "Wedding Wear", "Gown", "36", "White", "Like New", 32000, 18000, 4200],
  ["Olive Hiking Jacket", "Travel Outfit", "Jacket", "44", "Green", "Lightly Worn", 5000, 2200, 600],
  ["White Block Heels", "Footwear", "Heels", "36", "White", "New With Tags", 3800, 2600, 550],
  ["Sky Blue Lawn Kamiz", "Dress", "Kamiz", "42", "Blue", "Like New", 5200, 2700, 800],
  ["Black Sequin Saree", "Saree", "Saree", "Free Size", "Black", "Like New", 13000, 7200, 2000],
  ["Pink Mehendi Lehenga", "Wedding Wear", "Lehenga", "36", "Pink", "Lightly Worn", 26000, 13000, 3500],
  ["Beige Trench Jacket", "Travel Outfit", "Jacket", "38", "Gold", "Like New", 7000, 3900, 900],
  ["Emerald Silk Kamiz", "Dress", "Kamiz", "40", "Green", "New With Tags", 8500, 6000, 1400],
  ["Silver Party Heels", "Footwear", "Heels", "38", "White", "Like New", 4500, 2400, 650],
];

const DESC: Record<number, string> = {
  1: "Demo text: worn twice at family events, dry cleaned and stored carefully.",
  2: "Demo text: bridal gown with lace sleeves, professionally cleaned, no flaws.",
};

export type Review = { itemId: number; seller: string; stars: number; txt: string; name: string };
export const REVIEWS: Review[] = [
  { itemId: 1, seller: "demo-user", stars: 5, txt: "Demo text: lovely quality, exactly as described.", name: "Rima" },
  { itemId: 1, seller: "demo-user", stars: 4, txt: "Demo text: nice fit, delivery was on time.", name: "Sadia" },
];

export const ITEMS: Item[] = ROWS.map((r, k) => {
  const id = k + 1;
  const seller = SELLERS[k % SELLERS.length];
  const rv = REVIEWS.filter((x) => x.seller === seller.slug);
  return {
    id,
    name: r[0],
    cat: r[1],
    type: r[2],
    size: r[3],
    sizes: [r[3]],
    color: r[4],
    cond: r[5],
    orig: r[6],
    sell: r[7],
    rent: r[8],
    booked: r[9] || [],
    seller: seller.slug,
    sellerName: seller.name,
    sellerVerified: seller.verified,
    sellerRating: { avg: avg(rv), count: rv.length },
    status: id === 11 ? "pending_approval" : "live",
    feat: [1, 2, 4, 6, 7, 8, 10, 14, 18, 22].includes(id),
    desc: DESC[id] || "",
    photos: Array.from({ length: PHOTOS_PER_ITEM }, (_, p) => `/items/${id}-${p + 1}.jpg`),
  };
});

export const HERO = [
  { id: 1, bg: "#B04A7A", title: "Your wardrobe. Someone’s next favorite.", sub: "Wear more. Spend less." },
  { id: 2, bg: "#2D7F72", title: "Rent for 3 days", sub: "Wear it, return it, no storage" },
];
export const BANNERS = [{ id: 3, bg: "#6B4FA0", title: "Sell your old pieces and earn in your wallet" }];
export const TILE_COLORS = ["#B8651B", "#3F78A6", "#B04A7A", "#2D7F72", "#6B4FA0", "#7A5A2D", "#2D5F7A", "#7A2D5A"];

export const PAGES: Record<string, [string, string]> = {
  terms: ["Terms & Conditions", "Demo text: the Terms & Conditions will be written here."],
  privacy: ["Privacy Policy", "Demo text: the Privacy Policy will be written here."],
  refund: ["Refund & Return Policy", "Demo text: the Refund & Return Policy will be written here."],
  about: ["About ShareWardrobe", "Demo text: the About page will be written here."],
  faq: ["FAQ", "Demo text: frequently asked questions will be written here."],
};

// ---------- helpers ----------
export function avg(a: { stars: number }[]) { return a.length ? a.reduce((x, r) => x + r.stars, 0) / a.length : 0; }
export const byId = (id: number | string) => ITEMS.find((i) => i.id === Number(id));
export const sellerBySlug = (slug: string) => SELLERS.find((s) => s.slug === slug);
export const availItem = (i: Item) => i.status === "live";
export const canBuy = (i: Item) => i.sell > 0;
export const off = (i: Item) => Math.round((1 - i.sell / i.orig) * 100);
export const reviewsOf = (i: Item) => REVIEWS.filter((r) => r.itemId === i.id);
export const sellerReviews = (slug: string) => REVIEWS.filter((r) => r.seller === slug);


export const money = (n: number) => (n < 0 ? "−" : "") + "৳" + Math.abs(Math.round(n)).toLocaleString("en-US");

/** Is this start day blocked for renting? (booked, buffer days, or too soon) */
export const rentConflict = (i: Item, d: number) =>
  i.status !== "live" ||
  d < CFG.earliest ||
  i.booked.some((s) => s <= d + CFG.rentDays - 1 + CFG.bufAfter && s + CFG.rentDays - 1 >= d - CFG.bufBefore);

export type Filters = {
  q?: string; cat?: string; type?: string; color?: string; cond?: string;
  sizes?: string[]; min?: string; max?: string; sort?: string;
};

export function filterItems(f: Filters): Item[] {
  let r = ITEMS.filter(availItem);
  if (f.q) {
    const q = f.q.toLowerCase();
    r = r.filter((i) => (i.name + " " + i.cat + " " + i.type).toLowerCase().includes(q));
  }
  if (f.cat) r = r.filter((i) => i.cat === f.cat);
  if (f.type) r = r.filter((i) => i.type === f.type);
  if (f.color) r = r.filter((i) => i.color === f.color);
  if (f.cond) r = r.filter((i) => i.cond === f.cond);
  if (f.sizes && f.sizes.length) r = r.filter((i) => i.sizes.some((z) => f.sizes!.includes(z)));
  if (f.min) r = r.filter((i) => i.sell >= Number(f.min));
  if (f.max) r = r.filter((i) => i.sell <= Number(f.max));
  if (f.sort === "low") r.sort((a, b) => a.sell - b.sell);
  else if (f.sort === "high") r.sort((a, b) => b.sell - a.sell);
  else r.sort((a, b) => b.id - a.id);
  return r;
}

export function paginate<T>(list: T[], page: number, size = PAGE_SIZE) {
  const pages = Math.max(1, Math.ceil(list.length / size));
  const p = Math.min(Math.max(1, page || 1), pages);
  return { rows: list.slice((p - 1) * size, p * size), page: p, pages, total: list.length };
}

export function deliveryFee(dist: string, hasRent: boolean, sellers: number) {
  const f = CFG.base + (dist === "Dhaka City" ? 0 : CFG.outsideDhakaFee);
  return f * sellers * (hasRent ? 2 : 1);
}

export function suggestedPrices(orig: number, cond: string) {
  const ci = CONDS.indexOf(cond);
  return {
    sell: ci >= 0 ? Math.round(orig * CFG.condPct[ci]) : 0,
    sellPct: ci >= 0 ? Math.round(CFG.condPct[ci] * 100) : 0,
    rent: Math.round((orig / 1000) * CFG.rentPer1000),
  };
}

/** Day offset → "5 Dec" */
export function fd(o: number) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + o);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}
