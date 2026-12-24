// Sample data for the Protein Club admin panel.
// Everything here is mock data kept in localStorage until the backend APIs
// (A1–A12 in the backend flow document) are ready.

const now = Date.now();
const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const ago = (ms) => new Date(now - ms).toISOString();
const ahead = (ms) => new Date(now + ms).toISOString();

export const CATEGORIES = ["Fitness", "Health", "Family", "Diet", "Women", "Seniors", "Sports"];

export const communities = [
  { id: "c1", slug: "build-muscle", name: "Build Muscle Community", category: "Fitness", icon: "💪", description: "Build lean muscle with the right protein, food and workouts.", leaderId: "u2", members: 12840, posts: 1240, comments: 3860, activeMembers: 7920, engagement: 8.9, status: "active", createdAt: ago(210 * DAY) },
  { id: "c2", slug: "weight-management", name: "Weight Management", category: "Diet", icon: "⚖️", description: "Lose fat, stay fit and keep a healthy weight.", leaderId: "u4", members: 9460, posts: 980, comments: 2640, activeMembers: 5580, engagement: 7.8, status: "active", createdAt: ago(190 * DAY) },
  { id: "c3", slug: "womens-health", name: "Women's Health", category: "Women", icon: "🌸", description: "Protein through every stage of a woman's life.", leaderId: "u3", members: 7320, posts: 820, comments: 2210, activeMembers: 4980, engagement: 8.1, status: "active", createdAt: ago(170 * DAY) },
  { id: "c4", slug: "family-nutrition", name: "Family Nutrition", category: "Family", icon: "👨‍👩‍👧", description: "Better protein and nutrition for the whole family.", leaderId: "u6", members: 6980, posts: 710, comments: 1980, activeMembers: 4320, engagement: 6.9, status: "active", createdAt: ago(150 * DAY) },
  { id: "c5", slug: "vegetarian-protein", name: "Vegetarian Protein", category: "Diet", icon: "🥗", description: "Hit your protein target without meat.", leaderId: null, members: 5720, posts: 540, comments: 1420, activeMembers: 3860, engagement: 7.6, status: "active", createdAt: ago(120 * DAY) },
  { id: "c6", slug: "healthy-living-50", name: "50+ Healthy Living", category: "Seniors", icon: "❤️", description: "Strength, protein and mobility after fifty.", leaderId: null, members: 3600, posts: 310, comments: 860, activeMembers: 2110, engagement: 6.2, status: "active", createdAt: ago(90 * DAY) },
];

export const suggestions = [
  { id: "s1", name: "Men's Fitness", category: "Fitness", reason: "A space for men over 30 to talk strength training and protein.", byId: "u7", wantsToLead: true, status: "pending", createdAt: ago(5 * HOUR) },
  { id: "s2", name: "Runners Protein Club", category: "Sports", reason: "Protein and recovery for runners training for 10K and half marathons.", byId: "u9", wantsToLead: false, status: "pending", createdAt: ago(2 * DAY) },
  { id: "s3", name: "PCOS Nutrition", category: "Women", reason: "Women managing PCOS need protein-focused meal plans.", byId: "u10", wantsToLead: true, status: "pending", createdAt: ago(3 * DAY) },
];

export const groups = [
  { id: "g1", name: "Morning Walkers Vizag", communityId: "c6", privacy: "public", members: 240, ownerId: "u8", status: "active", createdAt: ago(40 * DAY) },
  { id: "g2", name: "Gym Beginners 2026", communityId: "c1", privacy: "public", members: 1180, ownerId: "u2", status: "active", createdAt: ago(32 * DAY) },
  { id: "g3", name: "New Moms Circle", communityId: "c3", privacy: "private", members: 412, ownerId: "u3", status: "active", createdAt: ago(28 * DAY) },
  { id: "g4", name: "Kids Lunchbox Ideas", communityId: "c4", privacy: "public", members: 860, ownerId: "u6", status: "active", createdAt: ago(20 * DAY) },
  { id: "g5", name: "Jain Protein Recipes", communityId: "c5", privacy: "public", members: 305, ownerId: "u11", status: "pending", createdAt: ago(1 * DAY) },
];

const m = (id, name, phone, city, goal, targetG, role, status, coins, streak, joinedDays, communityIds, avatar) => ({
  id, name, phone, city, goal, targetG, role, status, coins, streak, joinedAt: ago(joinedDays * DAY), communityIds, avatar,
});
export const members = [
  m("u1", "Manoj Kumar", "+91 98765 43210", "Visakhapatnam", "Build Muscle", 90, "member", "active", 1250, 7, 320, ["c1", "c4"], "avatar-vikram"),
  m("u2", "Rohit Sharma", "+91 98480 11223", "Hyderabad", "Build Muscle", 110, "leader", "active", 2910, 21, 300, ["c1"], "avatar-rohit"),
  m("u3", "Meera Iyer", "+91 99001 22334", "Chennai", "Improve Health", 65, "leader", "active", 2340, 14, 280, ["c3"], "avatar-meera"),
  m("u4", "Anjali Rao", "+91 97012 34567", "Bengaluru", "Lose Fat", 75, "leader", "active", 2105, 12, 260, ["c2"], "avatar-anjali"),
  m("u5", "Suresh Reddy", "+91 98660 45678", "Vijayawada", "Stay Active", 70, "member", "active", 1980, 9, 240, ["c6"], "avatar-suresh"),
  m("u6", "Priya Nair", "+91 94400 56789", "Kochi", "Family Nutrition", 60, "leader", "active", 1760, 5, 230, ["c4"], "avatar-priya"),
  m("u7", "Arjun Mehta", "+91 90000 67890", "Pune", "Build Muscle", 100, "member", "active", 1540, 4, 200, ["c1"], null),
  m("u8", "Lakshmi Devi", "+91 93900 78901", "Visakhapatnam", "Stay Active", 55, "member", "active", 860, 3, 180, ["c6"], null),
  m("u9", "Karthik S", "+91 95500 89012", "Chennai", "Eat More Protein", 85, "member", "active", 640, 2, 150, ["c1", "c5"], null),
  m("u10", "Divya Patel", "+91 96600 90123", "Ahmedabad", "Improve Health", 62, "member", "pending", 0, 0, 1, [], null),
  m("u11", "Neha Jain", "+91 97700 01234", "Jaipur", "Eat More Protein", 58, "member", "active", 420, 1, 90, ["c5"], null),
  m("u12", "Vikram Singh", "+91 98800 12345", "Delhi", "Lose Fat", 80, "member", "suspended", 120, 0, 60, ["c2"], null),
  m("u13", "Fake Promo Account", "+91 90909 09090", "Unknown", "Build Muscle", 90, "member", "blocked", 0, 0, 20, [], null),
  m("u14", "Sneha Kulkarni", "+91 91100 23456", "Mumbai", "Family Nutrition", 60, "member", "pending", 0, 0, 0, [], null),
  m("u15", "Ravi Teja", "+91 92200 34567", "Guntur", "Build Muscle", 95, "member", "active", 300, 2, 40, ["c1"], null),
];

export const posts = [
  { id: "p1", communityId: "c1", authorId: "u2", type: "photo", text: "My high-protein breakfast today: eggs, Greek yogurt and sprouts. 32 g protein!", likes: 128, comments: 24, status: "published", createdAt: ago(2 * HOUR) },
  { id: "p2", communityId: "c5", authorId: "u9", type: "poll", text: "What's your go-to protein snack? Roasted chana / Paneer cubes / Boiled eggs", likes: 64, comments: 18, status: "published", createdAt: ago(5 * HOUR) },
  { id: "p3", communityId: "c2", authorId: "u12", type: "text", text: "DM me for a miracle fat burner, lose 10 kg in 10 days!!! Link in bio", likes: 2, comments: 9, status: "published", createdAt: ago(6 * HOUR) },
  { id: "p4", communityId: "c4", authorId: "u6", type: "photo", text: "Kids' lunchbox: paneer paratha with curd. Both kids finished it!", likes: 210, comments: 41, status: "published", createdAt: ago(1 * DAY) },
  { id: "p5", communityId: "c3", authorId: "u14", type: "text", text: "First post here! Pregnant with my first, how much protein should I eat in the second trimester?", likes: 0, comments: 0, status: "pending", createdAt: ago(40 * MIN) },
  { id: "p6", communityId: "c1", authorId: "u15", type: "text", text: "Is 2 scoops of whey a day too much for a beginner?", likes: 0, comments: 0, status: "pending", createdAt: ago(25 * MIN) },
  { id: "p7", communityId: "c6", authorId: "u5", type: "text", text: "Walked 5 km today and hit 70 g protein. Day 9 streak!", likes: 86, comments: 12, status: "published", createdAt: ago(2 * DAY) },
  { id: "p8", communityId: "c2", authorId: "u13", type: "text", text: "Cheap supplements, wholesale price, WhatsApp now", likes: 0, comments: 3, status: "hidden", createdAt: ago(3 * DAY) },
];

export const reports = [
  { id: "r1", targetType: "post", targetId: "p3", excerpt: "DM me for a miracle fat burner, lose 10 kg in 10 days!!!", reason: "Spam or misleading health claims", reporterId: "u4", count: 7, status: "open", createdAt: ago(3 * HOUR) },
  { id: "r2", targetType: "comment", targetId: "p4", excerpt: "This is useless, nobody cares about your kids", reason: "Harassment", reporterId: "u6", count: 3, status: "open", createdAt: ago(9 * HOUR) },
  { id: "r3", targetType: "post", targetId: "p8", excerpt: "Cheap supplements, wholesale price, WhatsApp now", reason: "Spam", reporterId: "u2", count: 12, status: "removed", createdAt: ago(3 * DAY) },
  { id: "r4", targetType: "post", targetId: "p2", excerpt: "What's your go-to protein snack?", reason: "Off-topic", reporterId: "u12", count: 1, status: "open", createdAt: ago(1 * DAY) },
];

const dayTitles = [
  "Know Your Protein Requirement", "Build a Protein-Rich Breakfast", "Add Protein to Every Meal", "Smart Protein Snacking",
  "Track Your Daily Protein", "Easy High-Protein Recipes", "Protein & Workout Basics", "Hydration & Recovery",
  "Plant Protein Power", "Eating Out the Smart Way", "Protein for the Family", "Reading Food Labels",
  "Meal Prep Sunday", "Sleep, Stress & Protein", "Protein on a Budget", "Sweet Cravings, Protein Swaps",
  "Travel Without Breaking the Habit", "Strength at Every Age", "Your Protein Plate", "Make It a Lifestyle", "Celebrate & Plan Ahead",
];
export const makeDays = (titles = dayTitles) =>
  titles.map((title, i) => ({
    dayNo: i + 1,
    week: Math.floor(i / 7) + 1,
    title,
    videoUrl: `https://videos.eatprotein.in/21-day/day-${i + 1}.mp4`,
    duration: `${3 + (i % 3)}:${String(10 + ((i * 7) % 50)).padStart(2, "0")}`,
    activities: ["Watch the video", i % 2 === 0 ? "Do today's assignment" : "Log all your meals", "Try one high-protein recipe"],
    assignment: i % 2 === 0 ? "Share a photo of your high-protein meal with a short note." : "",
  }));

export const challenges = [
  { id: "ch1", slug: "21-day-protein-challenge", title: "21-Day Protein Challenge", type: "member", days: makeDays(), coinsPerDay: 100, status: "live", participants: 3480, completed: 612, startDate: ago(60 * DAY), createdAt: ago(70 * DAY) },
  { id: "ch2", slug: "21-day-muscle-build", title: "21-Day Muscle Build", type: "member", days: makeDays(dayTitles.map((t, i) => (i === 0 ? "Training Split Basics" : t))), coinsPerDay: 120, status: "live", participants: 910, completed: 0, startDate: ago(1 * DAY), createdAt: ago(28 * MIN) },
  { id: "ch3", slug: "family-health-happiness-game", title: "Family Health & Happiness Game", type: "family", days: makeDays(), coinsPerDay: 0, status: "live", participants: 1260, completed: 188, startDate: ago(45 * DAY), createdAt: ago(50 * DAY) },
  { id: "ch4", slug: "diwali-protein-sprint", title: "Diwali Protein Sprint (7 days)", type: "member", days: makeDays(dayTitles.slice(0, 7)), coinsPerDay: 80, status: "ended", participants: 2140, completed: 1320, startDate: ago(55 * DAY), createdAt: ago(62 * DAY) },
  { id: "ch5", slug: "new-year-reset", title: "New Year Protein Reset", type: "member", days: makeDays(), coinsPerDay: 100, status: "draft", participants: 0, completed: 0, startDate: ahead(10 * DAY), createdAt: ago(2 * DAY) },
];

export const submissions = [
  { id: "sb1", challengeId: "ch1", userId: "u1", dayNo: 6, note: "Made paneer bhurji with sprouts, around 28 g protein.", fileType: "photo", status: "pending", reason: "", createdAt: ago(30 * MIN) },
  { id: "sb2", challengeId: "ch1", userId: "u7", dayNo: 9, note: "Rajma quinoa bowl.", fileType: "photo", status: "pending", reason: "", createdAt: ago(2 * HOUR) },
  { id: "sb3", challengeId: "ch1", userId: "u9", dayNo: 3, note: "", fileType: "video", status: "pending", reason: "", createdAt: ago(4 * HOUR) },
  { id: "sb4", challengeId: "ch1", userId: "u5", dayNo: 11, note: "Family dinner: dal, egg curry, curd.", fileType: "photo", status: "approved", reason: "", createdAt: ago(1 * DAY) },
  { id: "sb5", challengeId: "ch1", userId: "u12", dayNo: 2, note: "random picture", fileType: "photo", status: "rejected", reason: "Photo does not show a meal.", createdAt: ago(2 * DAY) },
];

export const families = [
  { id: "f1", name: "The Kumar Family", ownerId: "u1", memberCount: 4, currentDay: 4, streak: 3, score: 75, kitCode: "EPK-7K2QXM", status: "active", startedOn: ago(4 * DAY) },
  { id: "f2", name: "Nair Household", ownerId: "u6", memberCount: 5, currentDay: 15, streak: 14, score: 88, kitCode: "EPK-P4LM2Z", status: "active", startedOn: ago(15 * DAY) },
  { id: "f3", name: "Team Reddy", ownerId: "u5", memberCount: 3, currentDay: 21, streak: 21, score: 94, kitCode: "EPK-Q8RT6Y", status: "completed", startedOn: ago(22 * DAY) },
  { id: "f4", name: "The Mehtas", ownerId: "u7", memberCount: 4, currentDay: 8, streak: 0, score: 41, kitCode: "EPK-B2VC9N", status: "active", startedOn: ago(10 * DAY) },
];

// Same order shape and statuses as the website checkout
// (proteinclub/src/services/kitOrderService.js). Refunds live in payment.status.
export const ORDER_STEPS = ["placed", "confirmed", "packed", "shipped", "out_for_delivery", "delivered"];
export const ORDER_STATES = ["payment_pending", "confirmed", "packed", "shipped", "out_for_delivery", "delivered", "cancelled"];
export const PAYMENT_METHODS = { razorpay: "Online (Razorpay)", upi: "UPI", card: "Card", netbanking: "Net banking", wallet: "Wallet", cod: "Cash on delivery" };

const flow = ["confirmed", "packed", "shipped", "out_for_delivery", "delivered"];
const ko = ({ n, userId, qty = 1, status, method, payStatus, placedAgo, address, contact, trackingNo = "", cancelledFrom }) => {
  const unitPrice = 999, unitMrp = 1499;
  const subtotal = unitPrice * qty;
  const at = (i) => new Date(now - placedAgo + i * 0.2 * placedAgo).toISOString();
  let history = [{ status: "placed", at: at(0) }];
  if (status === "cancelled") {
    if (cancelledFrom === "confirmed") history.push({ status: "confirmed", at: at(0.05) });
    history.push({ status: "cancelled", at: at(1) });
  } else if (status !== "payment_pending") {
    history = history.concat(flow.slice(0, flow.indexOf(status) + 1).map((s, i) => ({ status: s, at: at(i * 1 + 0.05) })));
  }
  return {
    id: `ko${n}`,
    number: `EP-${n}`,
    userId,
    item: { sku: "EP-FAMILY-KIT", name: "EatProtein Family Health & Happiness Kit", unitPrice, unitMrp, quantity: qty },
    pricing: { quantity: qty, subtotal, mrpTotal: unitMrp * qty, discount: (unitMrp - unitPrice) * qty, delivery: 0, total: subtotal },
    currency: "₹",
    contact,
    address,
    payment: { method, status: payStatus, reference: payStatus === "paid" || payStatus === "refund_initiated" || payStatus === "refunded" ? `pay_${n}DEMO${qty}` : "" },
    status,
    history,
    courier: trackingNo ? "BlueDart" : "",
    trackingNo,
    estimatedDelivery: new Date(now - placedAgo + 5 * DAY).toISOString(),
    createdAt: at(0),
  };
};
const addr = (fullName, phone, line1, line2, city, state, pincode, landmark = "", type = "home") => ({ fullName, phone, line1, line2, landmark, city, state, pincode, type });
export const kitOrders = [
  ko({ n: 20418, userId: "u1", status: "shipped", method: "upi", payStatus: "paid", placedAgo: 2 * DAY, trackingNo: "BD4471290", contact: { name: "Manoj Kumar", phone: "9876543210", email: "manoj@example.com" }, address: addr("Manoj Kumar", "9876543210", "Flat 302, Sai Residency", "MVP Colony, Sector 4", "Visakhapatnam", "Andhra Pradesh", "530017", "Near MVP Rythu Bazar") }),
  ko({ n: 20422, userId: "u9", status: "confirmed", method: "razorpay", payStatus: "paid", placedAgo: 6 * HOUR, contact: { name: "Karthik S", phone: "9550089012", email: "karthik@example.com" }, address: addr("Karthik S", "9550089012", "12, 3rd Avenue", "Anna Nagar", "Chennai", "Tamil Nadu", "600040") }),
  ko({ n: 20425, userId: "u11", qty: 2, status: "packed", method: "upi", payStatus: "paid", placedAgo: 20 * HOUR, contact: { name: "Neha Jain", phone: "9770001234", email: "neha@example.com" }, address: addr("Neha Jain", "9770001234", "45, Prithviraj Road", "C-Scheme", "Jaipur", "Rajasthan", "302001", "", "work") }),
  ko({ n: 20427, userId: "u8", status: "out_for_delivery", method: "cod", payStatus: "cod", placedAgo: 4 * DAY, trackingNo: "BD4471655", contact: { name: "Lakshmi Devi", phone: "9390078901", email: "" }, address: addr("Lakshmi Devi", "9390078901", "Door 8-12, Gandhi Street", "Gajuwaka", "Visakhapatnam", "Andhra Pradesh", "530026") }),
  ko({ n: 20401, userId: "u6", status: "delivered", method: "upi", payStatus: "paid", placedAgo: 18 * DAY, trackingNo: "BD4470012", contact: { name: "Priya Nair", phone: "9440056789", email: "priya@example.com" }, address: addr("Priya Nair", "9440056789", "Villa 6, Green Meadows", "Kadavanthra", "Kochi", "Kerala", "682020") }),
  ko({ n: 20398, userId: "u5", status: "delivered", method: "netbanking", payStatus: "paid", placedAgo: 24 * DAY, trackingNo: "BD4469931", contact: { name: "Suresh Reddy", phone: "9866045678", email: "suresh@example.com" }, address: addr("Suresh Reddy", "9866045678", "40-1-52, MG Road", "Benz Circle", "Vijayawada", "Andhra Pradesh", "520010") }),
  ko({ n: 20430, userId: "u15", status: "payment_pending", method: "razorpay", payStatus: "pending", placedAgo: 15 * MIN, contact: { name: "Ravi Teja", phone: "9220034567", email: "" }, address: addr("Ravi Teja", "9220034567", "4/12, Main Road", "Brodipet", "Guntur", "Andhra Pradesh", "522002") }),
  ko({ n: 20390, userId: "u12", status: "cancelled", cancelledFrom: "confirmed", method: "card", payStatus: "refunded", placedAgo: 30 * DAY, contact: { name: "Vikram Singh", phone: "9880012345", email: "vikram@example.com" }, address: addr("Vikram Singh", "9880012345", "B-22, Lajpat Nagar II", "Near Central Market", "New Delhi", "Delhi", "110024") }),
];

export const kits = [
  { id: "k1", qrCode: "EPK-7K2QXM", orderId: "EP-20418", status: "activated", activatedBy: "u1", activatedAt: ago(1 * DAY), batch: "B-2026-12" },
  { id: "k2", qrCode: "EPK-P4LM2Z", orderId: "EP-20401", status: "activated", activatedBy: "u6", activatedAt: ago(15 * DAY), batch: "B-2026-11" },
  { id: "k3", qrCode: "EPK-Q8RT6Y", orderId: "EP-20398", status: "activated", activatedBy: "u5", activatedAt: ago(22 * DAY), batch: "B-2026-11" },
  { id: "k4", qrCode: "EPK-B2VC9N", orderId: null, status: "activated", activatedBy: "u7", activatedAt: ago(10 * DAY), batch: "B-2026-11" },
  { id: "k5", qrCode: "EPK-H6JD3W", orderId: "EP-20425", status: "assigned", activatedBy: null, activatedAt: null, batch: "B-2026-12" },
  { id: "k6", qrCode: "EPK-T9XS1A", orderId: null, status: "unused", activatedBy: null, activatedAt: null, batch: "B-2026-12" },
  { id: "k7", qrCode: "EPK-M3NK8E", orderId: null, status: "unused", activatedBy: null, activatedAt: null, batch: "B-2026-12" },
];

export const experts = [
  { id: "e1", name: "Dr. Meera Rao", title: "Clinical Dietitian", specialty: "Pregnancy & women's nutrition", phone: "+91 98111 22233", communityIds: ["c3", "c4"], sessions: 24, rating: 4.9, status: "active", createdAt: ago(200 * DAY) },
  { id: "e2", name: "Coach Arvind", title: "Strength Coach", specialty: "Muscle gain, beginners", phone: "+91 98222 33344", communityIds: ["c1"], sessions: 31, rating: 4.8, status: "active", createdAt: ago(180 * DAY) },
  { id: "e3", name: "Kavya Menon", title: "Sports Nutritionist", specialty: "Runners, endurance", phone: "+91 98333 44455", communityIds: ["c1", "c2"], sessions: 12, rating: 4.7, status: "active", createdAt: ago(120 * DAY) },
  { id: "e4", name: "Dr. Ramesh Babu", title: "Geriatric Physician", specialty: "Healthy ageing, sarcopenia", phone: "+91 98444 55566", communityIds: ["c6"], sessions: 6, rating: 4.9, status: "active", createdAt: ago(60 * DAY) },
  { id: "e5", name: "Farah Khan", title: "Vegetarian Chef", specialty: "Plant protein recipes", phone: "+91 98555 66677", communityIds: ["c5"], sessions: 0, rating: 0, status: "invited", createdAt: ago(3 * DAY) },
];

export const leaderApplications = [
  { id: "la1", userId: "u7", communityId: "c1", experience: "Certified trainer, 5 years", why: "I coach beginners and want to help them reach their protein goals.", hours: "3–5", status: "pending", createdAt: ago(1 * DAY) },
  { id: "la2", userId: "u11", communityId: "c5", experience: "Food blogger, 40K followers", why: "I share Jain and vegetarian high-protein recipes every week.", hours: "6+", status: "pending", createdAt: ago(2 * DAY) },
  { id: "la3", userId: "u8", communityId: "c6", experience: "Retired PE teacher", why: "I lead a morning walking group of 60+ people in Vizag.", hours: "3–5", status: "approved", createdAt: ago(40 * DAY) },
];

export const events = [
  { id: "ev1", title: "Protein for Busy Families", kind: "webinar", mode: "online", startsAt: ahead(1 * DAY + 3 * HOUR), hostId: "e1", communityId: "c4", capacity: 500, registered: 312, location: "https://meet.eatprotein.in/busy-families", status: "scheduled" },
  { id: "ev2", title: "Vizag Protein Walk", kind: "event", mode: "venue", startsAt: ahead(6 * DAY), hostId: "e4", communityId: "c6", capacity: 200, registered: 80, location: "RK Beach, Visakhapatnam", status: "scheduled" },
  { id: "ev3", title: "Protein for Better Health", kind: "webinar", mode: "online", startsAt: ahead(9 * DAY), hostId: "e3", communityId: "c2", capacity: 1000, registered: 145, location: "https://meet.eatprotein.in/better-health", status: "scheduled" },
  { id: "ev4", title: "Vegetarian Protein Masterclass", kind: "webinar", mode: "online", startsAt: ahead(13 * DAY), hostId: "e5", communityId: "c5", capacity: 300, registered: 98, location: "https://meet.eatprotein.in/veg-masterclass", status: "draft" },
  { id: "ev5", title: "Strength Training 101", kind: "webinar", mode: "online", startsAt: ago(8 * DAY), hostId: "e2", communityId: "c1", capacity: 800, registered: 640, location: "https://meet.eatprotein.in/strength-101", status: "completed" },
];

export const resources = [
  { id: "rs1", title: "10 high-protein Indian breakfasts", type: "recipe", communityId: null, tags: ["breakfast", "veg"], url: "https://eatprotein.in/resources/breakfasts", views: 8420, status: "published", createdAt: ago(30 * DAY) },
  { id: "rs2", title: "Protein needs during pregnancy", type: "article", communityId: "c3", tags: ["pregnancy"], url: "https://eatprotein.in/resources/pregnancy", views: 5310, status: "published", createdAt: ago(25 * DAY) },
  { id: "rs3", title: "Protein and workouts, explained", type: "video", communityId: "c1", tags: ["workout"], url: "https://eatprotein.in/resources/workouts", views: 6120, status: "published", createdAt: ago(18 * DAY) },
  { id: "rs4", title: "Family protein planner", type: "pdf", communityId: "c4", tags: ["family", "planner"], url: "https://eatprotein.in/resources/family-planner.pdf", views: 2980, status: "published", createdAt: ago(10 * DAY) },
  { id: "rs5", title: "Plant protein cheat sheet", type: "pdf", communityId: "c5", tags: ["veg"], url: "https://eatprotein.in/resources/plant-protein.pdf", views: 0, status: "draft", createdAt: ago(1 * DAY) },
];

export const rewards = [
  { id: "rw1", title: "₹100 off protein packs", costCoins: 1000, stock: 500, redeemed: 214, status: "active" },
  { id: "rw2", title: "Free delivery", costCoins: 500, stock: 1000, redeemed: 402, status: "active" },
  { id: "rw3", title: "Exclusive community badge", costCoins: 300, stock: 9999, redeemed: 880, status: "active" },
  { id: "rw4", title: "Dietitian Q&A (15 mins)", costCoins: 1500, stock: 40, redeemed: 31, status: "active" },
  { id: "rw5", title: "EatProtein T-shirt", costCoins: 2500, stock: 0, redeemed: 120, status: "paused" },
];

export const redemptions = [
  { id: "rd1", rewardId: "rw1", userId: "u2", coupon: "EPC-100-8KQ2", status: "issued", createdAt: ago(3 * HOUR) },
  { id: "rd2", rewardId: "rw4", userId: "u3", coupon: "", status: "pending", createdAt: ago(5 * HOUR) },
  { id: "rd3", rewardId: "rw2", userId: "u5", coupon: "EPC-FD-2LM9", status: "issued", createdAt: ago(1 * DAY) },
  { id: "rd4", rewardId: "rw4", userId: "u6", coupon: "", status: "pending", createdAt: ago(1 * DAY) },
  { id: "rd5", rewardId: "rw3", userId: "u9", coupon: "BADGE", status: "issued", createdAt: ago(2 * DAY) },
];

export const coinAdjustments = [
  { id: "ca1", userId: "u5", amount: 200, reason: "Event volunteer bonus", by: "Super Admin", createdAt: ago(4 * DAY) },
  { id: "ca2", userId: "u12", amount: -100, reason: "Coins from removed spam posts", by: "Super Admin", createdAt: ago(3 * DAY) },
];

export const announcements = [
  { id: "an1", title: "Day 7 is live!", message: "Protein & Workout Basics is now unlocked. Watch the 5-minute video today.", audience: "challenge:ch1", channels: ["push", "in-app"], status: "sent", sendAt: ago(1 * DAY), reach: 3480 },
  { id: "an2", title: "Webinar tomorrow", message: "Join Dr. Meera Rao on Protein for Busy Families, 7 PM.", audience: "community:c4", channels: ["push"], status: "scheduled", sendAt: ahead(20 * HOUR), reach: 6980 },
];

export const activity = [
  { id: "a1", type: "community", title: "New community created", sub: "“Men's Fitness” suggested", at: ago(10 * MIN) },
  { id: "a2", type: "challenge", title: "New challenge launched", sub: "“21-Day Muscle Build”", at: ago(28 * MIN) },
  { id: "a3", type: "members", title: "356 new members joined", sub: "across 3 communities", at: ago(1 * HOUR) },
  { id: "a4", type: "event", title: "Webinar scheduled", sub: "“Protein for Better Health”", at: ago(2 * HOUR) },
  { id: "a5", type: "post", title: "24 new discussions", sub: "across communities", at: ago(3 * HOUR) },
  { id: "a6", type: "order", title: "Family kit order paid", sub: "EP-20422 · ₹999", at: ago(6 * HOUR) },
];

export const memberGrowth = [
  { month: "Apr", members: 26100, engagement: 5.1 },
  { month: "May", members: 29400, engagement: 5.6 },
  { month: "Jun", members: 32100, engagement: 5.9 },
  { month: "Jul", members: 34800, engagement: 6.4 },
  { month: "Aug", members: 38200, engagement: 6.8 },
  { month: "Sep", members: 40900, engagement: 7.1 },
  { month: "Oct", members: 43600, engagement: 7.5 },
  { month: "Nov", members: 48920, engagement: 7.9 },
];

export const settings = {
  metrics: { registeredMembers: 48920, membersDelta: 12.4, postsDelta: 18.7, challengesDelta: 33.3, eventsDelta: 60.0, expertsDelta: 20.0 },
  coinRules: {
    challengeDay: 100, family3: 300, family7: 500, family14: 1000, family21: 2000, dailyTarget: 10, firstPost: 20, eventAttend: 50,
  },
  kit: { price: 999, mrp: 1499, currency: "₹", note: "Inclusive of all taxes · Free delivery · App access included", stock: 420, deliveryCharge: 0 },
  moderation: { autoHideReports: 5, postsNeedApproval: "new-members", bannedWords: "miracle, wholesale, DM me" },
  general: { clubName: "Protein Club", supportPhone: "+91 80000 00000", timezone: "Asia/Kolkata" },
  admins: [
    { id: "ad1", name: "Manoj Kumar", email: "superadmin@example.com", role: "Super Admin" },
    { id: "ad2", name: "Content Team", email: "content@example.com", role: "Moderator" },
  ],
};

export const seed = {
  communities, suggestions, groups, members, posts, reports, challenges, submissions, families, kitOrders, kits,
  experts, leaderApplications, events, resources, rewards, redemptions, coinAdjustments, announcements, activity, memberGrowth, settings,
};
