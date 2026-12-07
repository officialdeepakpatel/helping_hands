/* =====================================================
   SAMPLE DATA
   Starting campaigns, events and settings, plus demo
   donations/volunteers/messages for the admin panel.
===================================================== */

export const CAUSES = ["Education", "Food", "Healthcare", "Shelter"];

/* ================= CAMPAIGNS ================= */
// Sample dates are counted from today, so campaigns and events never look "Ended" in a demo.
const dayFromToday = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// Free HD photos from Unsplash (Unsplash License). If a photo cannot load (no internet),
// the website shows the local photo in "fallbackPhoto" instead.
const unsplash = (photoId) => `https://images.unsplash.com/${photoId}?w=1600&q=80&auto=format&fit=crop`;

export const DEFAULT_CAMPAIGNS = [
  {
    id: "c1",
    title: "Education for Every Child",
    category: "Education",
    donateCause: "Education",
    image: unsplash("photo-1509099836639-18ba1795216d"),
    photo: unsplash("photo-1509099836639-18ba1795216d"),
    fallbackPhoto: "images/Education1.webp",
    description:
      "Help children access quality education, school supplies, books and the learning resources they need to build a brighter future.",
    raised: 72500,
    goal: 100000,
    supporters: 186,
    endDate: dayFromToday(45),
    status: "Active",
    featured: true,
  },
  {
    id: "c2",
    title: "Feed a Family",
    category: "Food",
    donateCause: "Food",
    image: unsplash("photo-1593113598332-cd288d649433"),
    photo: unsplash("photo-1593113598332-cd288d649433"),
    fallbackPhoto: "images/food1.webp",
    description:
      "Provide nutritious meals and monthly ration kits to families facing difficult circumstances.",
    raised: 91500,
    goal: 125000,
    supporters: 264,
    endDate: dayFromToday(38),
    status: "Active",
    featured: true,
  },
  {
    id: "c3",
    title: "Healthcare for Communities",
    category: "Healthcare",
    donateCause: "Healthcare",
    image: unsplash("photo-1576091160399-112ba8d25d1d"),
    photo: unsplash("photo-1576091160399-112ba8d25d1d"),
    fallbackPhoto: "images/healthcare1.webp",
    description:
      "Fund free health camps, check-ups and medicines for communities that have no nearby clinic.",
    raised: 148000,
    goal: 200000,
    supporters: 342,
    endDate: dayFromToday(60),
    status: "Active",
    featured: true,
  },
  {
    id: "c4",
    title: "A Better Future for Children",
    category: "Children",
    donateCause: "Education",
    image: unsplash("photo-1488521787991-ed7bbaae773c"),
    photo: unsplash("photo-1488521787991-ed7bbaae773c"),
    fallbackPhoto: "images/donate1.webp",
    description:
      "Support education, care and nutrition programmes that give children a fair start in life.",
    raised: 56800,
    goal: 90000,
    supporters: 128,
    endDate: dayFromToday(52),
    status: "Active",
    featured: false,
  },
  {
    id: "c5",
    title: "Help Families Rebuild",
    category: "Community",
    donateCause: "Shelter",
    image: unsplash("photo-1469571486292-0ba58a3f068b"),
    photo: unsplash("photo-1469571486292-0ba58a3f068b"),
    fallbackPhoto: "images/flood1.webp",
    description:
      "Help families affected by floods and emergencies with essential supplies and safe shelter.",
    raised: 109000,
    goal: 150000,
    supporters: 211,
    endDate: dayFromToday(75),
    status: "Active",
    featured: false,
  },
  {
    id: "c6",
    title: "Stronger Communities Together",
    category: "Community",
    donateCause: "Shelter",
    image: unsplash("photo-1497486751825-1233686d5d79"),
    photo: unsplash("photo-1497486751825-1233686d5d79"),
    fallbackPhoto: "images/aboutvolunteer.webp",
    description:
      "Back local initiatives, from clean-up drives to community kitchens, that create lasting change.",
    raised: 83500,
    goal: 120000,
    supporters: 197,
    endDate: dayFromToday(41),
    status: "Active",
    featured: false,
  },
];

/* ================= READY-MADE CAMPAIGNS =================
   Added from Admin → Campaigns → "Add ready-made campaigns".
   Photos: free HD photos from Unsplash (Unsplash License – free to use, no permission needed).
   They load from images.unsplash.com, so the computer needs internet to show them. */

const FALLBACK_BY_CAUSE = {
  Education: "images/Education1.webp",
  Food: "images/food1.webp",
  Healthcare: "images/healthcare1.webp",
  Shelter: "images/flood1.webp",
};

const readyMade = (id, title, category, donateCause, photo, credit, goal, description) => ({
  id, title, category, donateCause,
  image: photo,
  photo,
  fallbackPhoto: FALLBACK_BY_CAUSE[donateCause] || "images/aboutvolunteer.webp",
  photoCredit: credit,
  description, raised: 0, goal, supporters: 0,
  endDate: dayFromToday(60), status: "Active", featured: false,
});

export const READY_CAMPAIGNS = [
  readyMade("rc1", "Evening Classes for Every Child", "Education", "Education",
    unsplash("photo-1497486751825-1233686d5d79"), "Unsplash", 150000,
    "Free evening classes for 200 children from slum areas: teachers, books, notebooks and a safe, well-lit place to study after school."),
  readyMade("rc2", "Hot Meals for Hungry Children", "Food", "Food",
    unsplash("photo-1599059813005-11265ba4b4ce"), "Unsplash", 200000,
    "A warm, healthy meal every day for 300 children, so that no child has to study or sleep on an empty stomach."),
  readyMade("rc3", "Free Health Check-ups for Children", "Healthcare", "Healthcare",
    unsplash("photo-1584515933487-779824d29309"), "Unsplash", 180000,
    "Doctors, vaccinations, eye and dental check-ups and free medicines for children from low-income families."),
  readyMade("rc4", "Flood Relief and Safe Homes", "Community", "Shelter",
    unsplash("photo-1542810634-71277d95dcbb"), "Unsplash", 250000,
    "Emergency kits, dry food, tarpaulins and home repairs for families hit by monsoon floods."),
  readyMade("rc5", "Gift a Smile: Learning Kits for Little Ones", "Children", "Education",
    unsplash("photo-1577896851231-70ef18881754"), "Unsplash", 90000,
    "Colours, books, toys and a cheerful classroom for pre-school children who have never been to school."),
  readyMade("rc6", "Clean Water for Every Village", "Community", "Healthcare",
    unsplash("photo-1504159506876-f8338247a14a"), "Unsplash", 120000,
    "Hand pumps and water filters for villages where women and children walk kilometres every day for clean water."),
];

/* ================= EVENTS ================= */
export const DEFAULT_EVENTS = [
  {
    id: "e1",
    title: "Community Food Drive",
    type: "Food Drive",
    image: "images/food1.webp",
    published: true,
    date: dayFromToday(6),
    time: "9:00 AM – 1:00 PM",
    place: "Ahmedabad, Gujarat",
    description: "Pack and hand out ration kits to 300 families in Vatva and Behrampura.",
    volunteersNeeded: 30,
    registered: 18,
    status: "Upcoming",
  },
  {
    id: "e2",
    title: "Free Health Camp",
    type: "Health Camp",
    image: "images/healthcare1.webp",
    published: true,
    date: dayFromToday(13),
    time: "10:00 AM – 4:00 PM",
    place: "Vadodara, Gujarat",
    description: "Help doctors with registration, BP checks and medicine distribution.",
    volunteersNeeded: 20,
    registered: 11,
    status: "Upcoming",
  },
  {
    id: "e3",
    title: "Tree Plantation Drive",
    type: "Plantation",
    image: "images/voluteer3.webp",
    published: true,
    date: dayFromToday(20),
    time: "7:30 AM – 11:00 AM",
    place: "Gandhinagar, Gujarat",
    description: "Plant 500 saplings along the Sabarmati riverside with local schools.",
    volunteersNeeded: 40,
    registered: 9,
    status: "Upcoming",
  },
  {
    id: "e4",
    title: "Winter Blanket Distribution",
    type: "Relief",
    image: "images/voluteer2.webp",
    published: true,
    date: dayFromToday(27),
    time: "8:00 PM – 11:00 PM",
    place: "Surat, Gujarat",
    description: "Night walk to give warm blankets to people sleeping on the streets.",
    volunteersNeeded: 25,
    registered: 6,
    status: "Upcoming",
  },
  {
    id: "e5",
    title: "Back-to-School Kit Drive",
    type: "Education",
    image: "images/Education1.webp",
    published: true,
    date: dayFromToday(-24),
    time: "10:00 AM – 2:00 PM",
    place: "Ahmedabad, Gujarat",
    volunteersNeeded: 35,
    registered: 35,
    status: "Completed",
  },
];

/* ================= SETTINGS ================= */
export const DEFAULT_SETTINGS = {
  orgName: "Helping Hands",
  tagline: "Donate • Support • Create Change",
  email: "support@helpinghands.org",
  phone: "+91 98765 43210",
  address: "123 Charity Street, Ahmedabad, Gujarat",
  presetAmounts: [500, 1000, 2500, 5000, 10000],
  minAmount: 100,
  allowMonthly: true,
  upiEnabled: true,
  cardEnabled: true,
  netBankingEnabled: true,
  certificateSigner1: "Rahul Mehta",
  certificateSigner1Role: "Founder & Director",
  certificateSigner2: "Priya Sharma",
  certificateSigner2Role: "Programme Manager",
  notifyNewDonation: true,
  notifyNewVolunteer: true,
  notifyNewMessage: true,
};

/* ================= DEMO RECORDS ================= */

// Returns a date "daysAgo" days before today, as an ISO string.
function daysAgo(days, hour = 10) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, (days * 7) % 60, 0, 0);
  return date.toISOString();
}

const SAMPLE_PEOPLE = [
  ["Priya Shah", "Ahmedabad"],
  ["Amit Kumar", "Surat"],
  ["Neha Patel", "Rajkot"],
  ["Vivek Shah", "Vadodara"],
  ["Anjali Singh", "Gandhinagar"],
  ["Rohan Mehta", "Ahmedabad"],
  ["Sneha Joshi", "Bhavnagar"],
  ["Karan Desai", "Surat"],
  ["Pooja Iyer", "Mumbai"],
  ["Arjun Rao", "Pune"],
  ["Meera Nair", "Ahmedabad"],
  ["Rahul Verma", "Delhi"],
];

const SAMPLE_PAYMENTS = [
  ["UPI", "Google Pay"],
  ["UPI", "PhonePe"],
  ["Card", null],
  ["UPI", "Paytm"],
  ["Net Banking", null],
];

const SAMPLE_AMOUNTS = [
  500, 1000, 2500, 1000, 5000, 500, 2500, 10000, 1000, 1500, 2500, 750,
];

export function makeSampleDonations() {
  return Array.from({ length: 36 }).map((_, i) => {
    const [name, city] = SAMPLE_PEOPLE[i % SAMPLE_PEOPLE.length];
    const [method, upiApp] = SAMPLE_PAYMENTS[i % SAMPLE_PAYMENTS.length];
    const txn = `TXN${(48210000 + i * 1373).toString()}`;

    let status = "Completed";
    if (i % 17 === 6) status = "Refunded";
    else if (i % 13 === 3) status = "Pending";

    return {
      id: txn,
      transactionId: txn,
      donorName: i % 9 === 4 ? "Anonymous Donor" : name,
      email: `${name.split(" ")[0].toLowerCase()}@example.com`,
      phone: `98${String(76543210 + i * 911).slice(0, 8)}`,
      city,
      amount: SAMPLE_AMOUNTS[i % SAMPLE_AMOUNTS.length],
      cause: CAUSES[i % CAUSES.length],
      frequency: i % 5 === 0 ? "Monthly" : "One-Time",
      paymentMethod: method,
      upiApp,
      status,
      paymentDate: daysAgo(Math.floor(i * 4.8), 9 + (i % 9)),
      sample: true,
    };
  });
}

export function makeSampleVolunteers() {
  return [
    {
      id: "v1",
      name: "Sneha Joshi",
      email: "sneha@example.com",
      phone: "9876501234",
      city: "Ahmedabad",
      interest: "Education Support",
      availability: "Weekends",
      skills: "Teaching, Gujarati",
      message: "I teach maths and would love to help at a learning centre.",
      status: "Pending",
      submittedAt: daysAgo(1),
      sample: true,
    },
    {
      id: "v2",
      name: "Karan Desai",
      email: "karan@example.com",
      phone: "9988776655",
      city: "Surat",
      interest: "Food & Community Support",
      availability: "Weekends",
      skills: "Logistics, driving",
      message: "I have a van and can help with distribution.",
      status: "Pending",
      submittedAt: daysAgo(2),
      sample: true,
    },
    {
      id: "v3",
      name: "Dr. Meera Nair",
      email: "meera@example.com",
      phone: "9123456789",
      city: "Vadodara",
      interest: "Community Wellness",
      availability: "Occasional events only",
      skills: "General physician",
      message: "Available for health camps once a month.",
      status: "Approved",
      submittedAt: daysAgo(6),
      sample: true,
    },
    {
      id: "v4",
      name: "Arjun Rao",
      email: "arjun@example.com",
      phone: "9871234567",
      city: "Gandhinagar",
      interest: "Environment Projects",
      availability: "Both weekdays and weekends",
      skills: "Event management",
      message: "",
      status: "Approved",
      submittedAt: daysAgo(11),
      sample: true,
    },
    {
      id: "v5",
      name: "Pooja Iyer",
      email: "pooja@example.com",
      phone: "9765432109",
      city: "Ahmedabad",
      interest: "Digital Support",
      availability: "Weekdays",
      skills: "Design, social media",
      message: "Can help with posters and Instagram.",
      status: "Rejected",
      submittedAt: daysAgo(15),
      sample: true,
    },
  ];
}

export function makeSampleMessages() {
  return [
    {
      id: "m1",
      name: "Rohan Mehta",
      email: "rohan@example.com",
      subject: "Partnership",
      message:
        "Our company would like to sponsor the education campaign as part of our CSR programme. Who should we talk to?",
      status: "Unread",
      createdAt: daysAgo(0, 9),
      sample: true,
    },
    {
      id: "m2",
      name: "Anjali Singh",
      email: "anjali@example.com",
      subject: "Donation",
      message:
        "I made a donation yesterday but did not receive the receipt email. Transaction TXN48212746.",
      status: "Unread",
      createdAt: daysAgo(1, 15),
      sample: true,
    },
    {
      id: "m3",
      name: "Vivek Shah",
      email: "vivek@example.com",
      subject: "Volunteering",
      message: "Is there a minimum age to volunteer at the food drive?",
      status: "Replied",
      createdAt: daysAgo(4, 11),
      sample: true,
    },
  ];
}

export function makeSampleUsers() {
  return SAMPLE_PEOPLE.slice(0, 8).map(([name, city], i) => ({
    id: `u${i + 1}`,
    name,
    email: `${name.split(" ")[0].toLowerCase()}@example.com`,
    phone: `98${String(12345670 + i * 777).slice(0, 8)}`,
    city,
    createdAt: daysAgo(10 + i * 9),
    sample: true,
  }));
}
