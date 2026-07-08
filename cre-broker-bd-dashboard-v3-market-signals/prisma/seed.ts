import { PrismaClient } from "@prisma/client";

type PipelineStatus = "cold" | "engaged" | "pitching" | "won" | "lost" | "not_a_fit";
type ActivityType = "call" | "email" | "meeting" | "note";

const prisma = new PrismaClient();

const baseDate = new Date("2026-06-18T12:00:00");

function addDays(days: number) {
  const date = new Date(baseDate);
  date.setDate(date.getDate() + days);
  return date;
}

const tenants: {
  name: string;
  industry: string;
  property: string;
  address: string;
  suite: string;
  squareFeet: number;
  expirationDays: number;
  status: PipelineStatus;
  ownerName?: string;
  contact: { name: string; title: string; email: string; phone: string; linkedInUrl: string };
  activity?: { type: ActivityType; subject: string; daysAgo: number; notes: string };
  notes: string;
}[] = [
  {
    name: "Pacific Biolabs",
    industry: "Life science",
    property: "Torrey Ridge Science Center",
    address: "10421 Pacific Center Ct, San Diego, CA",
    suite: "210",
    squareFeet: 18400,
    expirationDays: 72,
    status: "cold",
    ownerName: "Alex Morgan",
    contact: {
      name: "Maya Chen",
      title: "VP Operations",
      email: "maya.chen@pacificbiolabs.example",
      phone: "(858) 555-0142",
      linkedInUrl: "https://www.linkedin.com/in/mayachen"
    },
    notes: "Likely lab expansion candidate near UTC and Torrey Pines."
  },
  {
    name: "HarborTech Systems",
    industry: "Defense technology",
    property: "Sorrento Gateway",
    address: "5905 Pacific Center Blvd, San Diego, CA",
    suite: "500",
    squareFeet: 32000,
    expirationDays: 140,
    status: "engaged",
    ownerName: "Dana Brooks",
    contact: {
      name: "Evan Parker",
      title: "Chief Financial Officer",
      email: "evan.parker@harbortech.example",
      phone: "(858) 555-0198",
      linkedInUrl: "https://www.linkedin.com/in/evanparker"
    },
    activity: { type: "meeting", subject: "Intro meeting on renewal risk", daysAgo: 18, notes: "CFO asked for UTC and Sorrento Mesa options." },
    notes: "Large requirement with possible consolidation opportunity."
  },
  {
    name: "Sunset Health Plans",
    industry: "Healthcare administration",
    property: "Mission Valley Corporate Center",
    address: "8880 Rio San Diego Dr, San Diego, CA",
    suite: "320",
    squareFeet: 22600,
    expirationDays: 210,
    status: "pitching",
    ownerName: "Alex Morgan",
    contact: {
      name: "Priya Raman",
      title: "Director of Real Estate",
      email: "priya.raman@sunsethealth.example",
      phone: "(619) 555-0177",
      linkedInUrl: "https://www.linkedin.com/in/priyaraman"
    },
    activity: { type: "email", subject: "Sent relocation short list", daysAgo: 9, notes: "Needs comparison of parking ratios and tenant improvement packages." },
    notes: "Decision team wants employee commute analysis later."
  },
  {
    name: "Bluefin Robotics Lab",
    industry: "Marine robotics",
    property: "Point Loma Tech Works",
    address: "2750 Shelter Island Dr, San Diego, CA",
    suite: "A",
    squareFeet: 12800,
    expirationDays: 38,
    status: "cold",
    ownerName: "Sam Rivera",
    contact: {
      name: "Carlos Medina",
      title: "Founder",
      email: "carlos.medina@bluefinrobotics.example",
      phone: "(619) 555-0111",
      linkedInUrl: "https://www.linkedin.com/in/carlosmedina"
    },
    notes: "Specialized shop and office mix; near-term expiration."
  },
  {
    name: "Cabrillo Wealth Partners",
    industry: "Financial services",
    property: "La Jolla Commons",
    address: "4747 Executive Dr, San Diego, CA",
    suite: "900",
    squareFeet: 9200,
    expirationDays: 330,
    status: "engaged",
    contact: {
      name: "Lena Ortiz",
      title: "Managing Partner",
      email: "lena.ortiz@cabrillowp.example",
      phone: "(858) 555-0183",
      linkedInUrl: "https://www.linkedin.com/in/lenaortiz"
    },
    activity: { type: "call", subject: "Checked timing and renewal posture", daysAgo: 5, notes: "Open to a stay-vs-go analysis in Q3." },
    notes: "Relationship is warm but timing is less urgent."
  },
  {
    name: "North Park Creative Co.",
    industry: "Creative agency",
    property: "Block D Makers Building",
    address: "3077 University Ave, San Diego, CA",
    suite: "201",
    squareFeet: 6400,
    expirationDays: 155,
    status: "cold",
    contact: {
      name: "Tessa Greene",
      title: "Agency Principal",
      email: "tessa.greene@northparkcreative.example",
      phone: "(619) 555-0125",
      linkedInUrl: "https://www.linkedin.com/in/tessagreene"
    },
    notes: "Creative office user may want street-level brand presence."
  },
  {
    name: "Verde Solar Analytics",
    industry: "Clean energy software",
    property: "Kearny Mesa Innovation Center",
    address: "9449 Balboa Ave, San Diego, CA",
    suite: "140",
    squareFeet: 14850,
    expirationDays: 265,
    status: "pitching",
    contact: {
      name: "Noah Kim",
      title: "COO",
      email: "noah.kim@verdesolar.example",
      phone: "(858) 555-0168",
      linkedInUrl: "https://www.linkedin.com/in/noahkim"
    },
    activity: { type: "meeting", subject: "Presented three-market option set", daysAgo: 3, notes: "Prefers Kearny Mesa, UTC, or Del Mar Heights." },
    notes: "Growth forecast could push requirement above 20,000 SF."
  },
  {
    name: "Seaport Med Devices",
    industry: "Medical device",
    property: "Del Mar Heights Life Science Plaza",
    address: "12555 High Bluff Dr, San Diego, CA",
    suite: "410",
    squareFeet: 27600,
    expirationDays: 118,
    status: "cold",
    contact: {
      name: "Grace Holloway",
      title: "Head of Workplace",
      email: "grace.holloway@seaportmed.example",
      phone: "(858) 555-0109",
      linkedInUrl: "https://www.linkedin.com/in/graceholloway"
    },
    notes: "Large office and R&D footprint with fast-approaching expiration."
  },
  {
    name: "Barrio Logistics",
    industry: "Logistics",
    property: "Otay Mesa Distribution Center",
    address: "7525 Airway Rd, San Diego, CA",
    suite: "B",
    squareFeet: 54000,
    expirationDays: 245,
    status: "engaged",
    contact: {
      name: "Javier Ruiz",
      title: "General Manager",
      email: "javier.ruiz@barriologistics.example",
      phone: "(619) 555-0190",
      linkedInUrl: "https://www.linkedin.com/in/javierruiz"
    },
    activity: { type: "call", subject: "Discussed yard and clear height needs", daysAgo: 22, notes: "Needs 30-foot clear and cross-border access." },
    notes: "Industrial user with operational pain points."
  },
  {
    name: "Torrey CloudWorks",
    industry: "Cloud software",
    property: "One Paseo Office",
    address: "12830 El Camino Real, San Diego, CA",
    suite: "250",
    squareFeet: 11800,
    expirationDays: 410,
    status: "cold",
    contact: {
      name: "Rachel Stein",
      title: "People Operations Lead",
      email: "rachel.stein@torreycloud.example",
      phone: "(858) 555-0133",
      linkedInUrl: "https://www.linkedin.com/in/rachelstein"
    },
    notes: "Hybrid workplace user; later expiration."
  },
  {
    name: "Balboa Specialty Foods",
    industry: "Food production",
    property: "Miramar Industrial Park",
    address: "7060 Miramar Rd, San Diego, CA",
    suite: "12",
    squareFeet: 21300,
    expirationDays: 88,
    status: "engaged",
    contact: {
      name: "Hannah Lee",
      title: "Operations Director",
      email: "hannah.lee@balboafoods.example",
      phone: "(858) 555-0155",
      linkedInUrl: "https://www.linkedin.com/in/hannahlee"
    },
    activity: { type: "email", subject: "Asked about cold storage alternatives", daysAgo: 16, notes: "Considering expansion but budget sensitive." },
    notes: "Short timeline and specialized industrial requirement."
  },
  {
    name: "Gaslamp Games Studio",
    industry: "Gaming",
    property: "Downtown Creative Lofts",
    address: "845 J St, San Diego, CA",
    suite: "602",
    squareFeet: 7800,
    expirationDays: 190,
    status: "lost",
    contact: {
      name: "Owen Mills",
      title: "Studio Manager",
      email: "owen.mills@gaslampgames.example",
      phone: "(619) 555-0149",
      linkedInUrl: "https://www.linkedin.com/in/owenmills"
    },
    activity: { type: "note", subject: "Selected renewal with incumbent broker", daysAgo: 11, notes: "Keep warm for future growth." },
    notes: "Closed out of current pursuit."
  },
  {
    name: "Scripps Data Institute",
    industry: "Research",
    property: "Campus Pointe",
    address: "10300 Campus Point Dr, San Diego, CA",
    suite: "180",
    squareFeet: 36500,
    expirationDays: 300,
    status: "pitching",
    contact: {
      name: "Ari Feldman",
      title: "Facilities Director",
      email: "ari.feldman@scrippsdata.example",
      phone: "(858) 555-0120",
      linkedInUrl: "https://www.linkedin.com/in/arifeldman"
    },
    activity: { type: "email", subject: "Shared lab conversion assumptions", daysAgo: 12, notes: "Waiting on internal capital approval." },
    notes: "High-value account; stale pitch."
  },
  {
    name: "Mission Craft Coffee",
    industry: "Retail and production",
    property: "Liberty Station Marketplace",
    address: "2820 Historic Decatur Rd, San Diego, CA",
    suite: "106",
    squareFeet: 4200,
    expirationDays: 60,
    status: "cold",
    contact: {
      name: "Sofia Alvarez",
      title: "Owner",
      email: "sofia.alvarez@missioncraft.example",
      phone: "(619) 555-0138",
      linkedInUrl: "https://www.linkedin.com/in/sofia-alvarez"
    },
    notes: "Retail tenant may need second location or renewal leverage."
  },
  {
    name: "UTC Cyber Defense",
    industry: "Cybersecurity",
    property: "Costa Verde Center",
    address: "8520 Costa Verde Blvd, San Diego, CA",
    suite: "700",
    squareFeet: 16400,
    expirationDays: 126,
    status: "won",
    contact: {
      name: "Marcus Bell",
      title: "CEO",
      email: "marcus.bell@utccyber.example",
      phone: "(858) 555-0172",
      linkedInUrl: "https://www.linkedin.com/in/marcusbell"
    },
    activity: { type: "meeting", subject: "Signed representation agreement", daysAgo: 4, notes: "Moving into active assignment outside BD list." },
    notes: "Won account; hidden from main dashboard."
  },
  {
    name: "Coronado Marine Supply",
    industry: "Marine supply",
    property: "National City Industrial Suites",
    address: "1420 Tidelands Ave, National City, CA",
    suite: "3",
    squareFeet: 19800,
    expirationDays: 175,
    status: "not_a_fit",
    contact: {
      name: "Derek Vaughn",
      title: "President",
      email: "derek.vaughn@coronadomarine.example",
      phone: "(619) 555-0162",
      linkedInUrl: "https://www.linkedin.com/in/derekvaughn"
    },
    activity: { type: "call", subject: "Disqualified due to ownership preference", daysAgo: 19, notes: "Only wants to buy owner-user property." },
    notes: "Not a tenant rep fit for this dashboard."
  },
  {
    name: "La Mesa Orthopedics",
    industry: "Healthcare",
    property: "Alvarado Medical Plaza",
    address: "6386 Alvarado Ct, San Diego, CA",
    suite: "220",
    squareFeet: 11200,
    expirationDays: 94,
    status: "cold",
    contact: {
      name: "Nina Patel",
      title: "Practice Administrator",
      email: "nina.patel@lamesaortho.example",
      phone: "(619) 555-0188",
      linkedInUrl: "https://www.linkedin.com/in/ninapatel"
    },
    notes: "Medical office expiration inside the 3-month window."
  },
  {
    name: "Ocean Beach Apparel",
    industry: "E-commerce",
    property: "Sports Arena Flex Center",
    address: "3350 Sports Arena Blvd, San Diego, CA",
    suite: "G",
    squareFeet: 15750,
    expirationDays: 225,
    status: "engaged",
    contact: {
      name: "Ben Walsh",
      title: "Founder",
      email: "ben.walsh@obapparel.example",
      phone: "(619) 555-0150",
      linkedInUrl: "https://www.linkedin.com/in/benwalsh"
    },
    activity: { type: "meeting", subject: "Reviewed warehouse growth plan", daysAgo: 13, notes: "Wants better loading and showroom frontage." },
    notes: "Follow-up soon but not yet stale under 14-day rule."
  },
  {
    name: "Genesee Legal Group",
    industry: "Legal services",
    property: "Governor Park",
    address: "5151 Shoreham Pl, San Diego, CA",
    suite: "280",
    squareFeet: 8600,
    expirationDays: 35,
    status: "cold",
    contact: {
      name: "Amelia Ross",
      title: "Managing Attorney",
      email: "amelia.ross@geneseelegal.example",
      phone: "(858) 555-0131",
      linkedInUrl: "https://www.linkedin.com/in/ameliaross"
    },
    notes: "Very close expiration; needs immediate outreach."
  },
  {
    name: "Little Italy Design Works",
    industry: "Architecture",
    property: "India Street Studios",
    address: "2210 India St, San Diego, CA",
    suite: "4B",
    squareFeet: 5800,
    expirationDays: 365,
    status: "cold",
    contact: {
      name: "Victor Lane",
      title: "Principal",
      email: "victor.lane@lidesign.example",
      phone: "(619) 555-0144",
      linkedInUrl: "https://www.linkedin.com/in/victorlane"
    },
    notes: "Design firm values walkable location and natural light."
  },
  {
    name: "Mesa Robotics",
    industry: "Automation",
    property: "Clairemont Mesa Tech Park",
    address: "4330 Viewridge Ave, San Diego, CA",
    suite: "120",
    squareFeet: 24800,
    expirationDays: 160,
    status: "pitching",
    contact: {
      name: "Iris Wong",
      title: "VP Finance",
      email: "iris.wong@mesarobotics.example",
      phone: "(858) 555-0119",
      linkedInUrl: "https://www.linkedin.com/in/iriswong"
    },
    activity: { type: "call", subject: "Reviewed proposal timing", daysAgo: 8, notes: "Asked for final tour list this week." },
    notes: "Pitching and stale under 7-day rule."
  },
  {
    name: "San Diego EdTech",
    industry: "Education software",
    property: "Mission Gorge Office Center",
    address: "6699 Alvarado Rd, San Diego, CA",
    suite: "150",
    squareFeet: 10100,
    expirationDays: 278,
    status: "engaged",
    contact: {
      name: "Paige Turner",
      title: "Chief People Officer",
      email: "paige.turner@sdedtech.example",
      phone: "(619) 555-0181",
      linkedInUrl: "https://www.linkedin.com/in/paigeturner"
    },
    activity: { type: "email", subject: "Sent workplace survey template", daysAgo: 27, notes: "Needs reconnect; decision team went quiet." },
    notes: "Engaged account now stale."
  },
  {
    name: "Carmel Valley BioCompute",
    industry: "Bioinformatics",
    property: "Del Mar Corporate Centre",
    address: "12230 El Camino Real, San Diego, CA",
    suite: "360",
    squareFeet: 17600,
    expirationDays: 515,
    status: "cold",
    contact: {
      name: "Theo Grant",
      title: "COO",
      email: "theo.grant@cvbiocompute.example",
      phone: "(858) 555-0104",
      linkedInUrl: "https://www.linkedin.com/in/theogrant"
    },
    notes: "Good longer-term target for nurture list."
  },
  {
    name: "East Village Fintech",
    industry: "Financial technology",
    property: "DiamondView Tower",
    address: "350 Tenth Ave, San Diego, CA",
    suite: "820",
    squareFeet: 13400,
    expirationDays: 105,
    status: "cold",
    contact: {
      name: "Jules Martin",
      title: "Head of Finance",
      email: "jules.martin@evfintech.example",
      phone: "(619) 555-0179",
      linkedInUrl: "https://www.linkedin.com/in/julesmartin"
    },
    notes: "Downtown user with lease inside four months."
  },
  {
    name: "Poway Precision Parts",
    industry: "Manufacturing",
    property: "Poway Business Park",
    address: "13955 Stowe Dr, Poway, CA",
    suite: "C",
    squareFeet: 42100,
    expirationDays: 198,
    status: "cold",
    contact: {
      name: "Monica Price",
      title: "Controller",
      email: "monica.price@powayprecision.example",
      phone: "(858) 555-0127",
      linkedInUrl: "https://www.linkedin.com/in/monicaprice"
    },
    notes: "Large industrial target with renewal leverage angle."
  }
];

async function main() {
  await prisma.activity.deleteMany();
  await prisma.reminder.deleteMany();
  await prisma.marketSignal.deleteMany();
  await prisma.contact.deleteMany();
  await prisma.lease.deleteMany();
  await prisma.user.deleteMany();
  await prisma.company.deleteMany();

  await prisma.user.createMany({
    data: [
      { name: "Alex Morgan", email: "alex.morgan@example.com", role: "broker" },
      { name: "Dana Brooks", email: "dana.brooks@example.com", role: "broker" },
      { name: "Sam Rivera", email: "sam.rivera@example.com", role: "associate" }
    ]
  });

  for (const tenant of tenants) {
    const company = await prisma.company.create({
      data: {
        name: tenant.name,
        industry: tenant.industry,
        website: `https://${tenant.name.toLowerCase().replaceAll(" ", "").replaceAll(".", "")}.example`,
        notes: tenant.notes
      }
    });

    const contact = await prisma.contact.create({
      data: {
        ...tenant.contact,
        notes: "Primary real estate or operations contact.",
        companyId: company.id
      }
    });

    const lease = await prisma.lease.create({
      data: {
        property: tenant.property,
        address: tenant.address,
        suite: tenant.suite,
        squareFeet: tenant.squareFeet,
        expirationDate: addDays(tenant.expirationDays),
        status: tenant.status,
        notes: tenant.notes,
        ownerName: tenant.ownerName ?? "Alex Morgan",
        source: "seed",
        companyId: company.id
      }
    });

    if (tenant.activity) {
      await prisma.activity.create({
        data: {
          type: tenant.activity.type,
          subject: tenant.activity.subject,
          notes: tenant.activity.notes,
          occurredAt: addDays(-tenant.activity.daysAgo),
          companyId: company.id,
          contactId: contact.id,
          leaseId: lease.id
        }
      });
    }

    if (tenant.status === "engaged" || tenant.status === "pitching") {
      await prisma.reminder.create({
        data: {
          title: `Follow up with ${tenant.name}`,
          dueDate: addDays(tenant.status === "pitching" ? 2 : 7),
          notes: "Seeded reminder based on active pursuit status.",
          companyId: company.id,
          contactId: contact.id,
          leaseId: lease.id
        }
      });
    }

    if (tenant.expirationDays <= 180 || tenant.status === "engaged" || tenant.status === "pitching") {
      const type =
        tenant.industry.includes("Life") || tenant.industry.includes("Medical")
          ? "expansion"
          : tenant.status === "pitching"
            ? "relocation"
            : tenant.squareFeet > 25000
              ? "hiring"
              : "lease event";

      await prisma.marketSignal.create({
        data: {
          title: `${tenant.name} shows ${type} signal near lease decision window`,
          signalType: type,
          source: "Demo market scraper",
          sourceUrl: `https://www.google.com/search?q=${encodeURIComponent(`${tenant.name} San Diego ${type}`)}`,
          summary: `Prototype signal combining market movement keywords with a ${tenant.expirationDays}-day lease expiration window. Broker should verify externally before outreach.`,
          signalDate: addDays(-Math.min(30, Math.floor(tenant.expirationDays / 6))),
          priority: tenant.expirationDays <= 90 ? 92 : tenant.status === "pitching" ? 86 : 74,
          companyId: company.id
        }
      });
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
