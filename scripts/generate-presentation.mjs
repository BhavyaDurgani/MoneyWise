import fs from "fs";
import path from "path";
import PptxGenJS from "pptxgenjs";

const pptx = new PptxGenJS();
pptx.layout = "LAYOUT_16x9";
pptx.author = "Team Brain dead — Bhavya Durgani & Jinay Bhatt";
pptx.company = "HACKDAY 2.0 | DECODEP";
pptx.subject = "FIN02: Story-Based Money-Choice Simulator";
pptx.title = "MoneyWise — Your Financial Decisions, Your Future";

const COLORS = {
  bg: "F5F3EC",
  bgMuted: "EDEAE1",
  card: "FFFEFA",
  green: "244B3B",
  sage: "91A58C",
  orange: "D9915B",
  text: "252D28",
  muted: "747A70",
  border: "E3E0D6",
  white: "FFFEFA",
};

function addSlideChrome(slide, slideNum, kicker) {
  slide.background = { color: COLORS.bg };

  // Top accent bar
  slide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 10,
    h: 0.08,
    fill: { color: COLORS.green },
    line: { color: COLORS.green },
  });

  // Kicker pill
  slide.addText(kicker.toUpperCase(), {
    x: 0.6,
    y: 0.32,
    w: 6.5,
    h: 0.28,
    fontFace: "DM Sans",
    fontSize: 10,
    bold: true,
    color: COLORS.orange,
    charSpacing: 1.5,
  });

  // Brand top right
  slide.addText("MoneyWise · FIN02", {
    x: 7.4,
    y: 0.32,
    w: 2.0,
    h: 0.28,
    fontFace: "DM Sans",
    fontSize: 10,
    bold: true,
    color: COLORS.green,
    align: "right",
  });

  // Footer line & disclaimer
  slide.addShape(pptx.ShapeType.line, {
    x: 0.6,
    y: 5.18,
    w: 8.8,
    h: 0,
    line: { color: COLORS.border, width: 1 },
  });

  slide.addText(
    "HACKDAY 2.0 · DECODEP · Team Brain dead (Bhavya Durgani, Jinay Bhatt) · Educational Simulation Only",
    {
      x: 0.6,
      y: 5.24,
      w: 7.8,
      h: 0.25,
      fontFace: "DM Sans",
      fontSize: 8.5,
      color: COLORS.muted,
    }
  );

  slide.addText(`${slideNum} / 7`, {
    x: 8.5,
    y: 5.24,
    w: 0.9,
    h: 0.25,
    fontFace: "DM Sans",
    fontSize: 9,
    bold: true,
    color: COLORS.green,
    align: "right",
  });
}

function addCard(slide, x, y, w, h, opts = {}) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: 0.08,
    fill: { color: opts.fill || COLORS.card },
    line: { color: opts.border || COLORS.border, width: 1 },
  });
}

// =========================================================================
// SLIDE 1: PROBLEM STATEMENT
// =========================================================================
{
  const slide = pptx.addSlide();
  addSlideChrome(slide, 1, "Slide 1 · Problem Statement");

  slide.addText("Story-Based Money-Choice Simulator", {
    x: 0.6,
    y: 0.65,
    w: 8.8,
    h: 0.55,
    fontFace: "Georgia",
    fontSize: 28,
    bold: true,
    color: COLORS.green,
  });

  slide.addText("MoneyWise — Your Financial Decisions, Your Future.", {
    x: 0.6,
    y: 1.22,
    w: 8.8,
    h: 0.32,
    fontFace: "DM Sans",
    fontSize: 13,
    italic: true,
    color: COLORS.muted,
  });

  // Left Info Card: Metadata
  addCard(slide, 0.6, 1.72, 3.3, 3.15, { fill: COLORS.green, border: COLORS.green });
  slide.addText("HACKATHON BRIEF", {
    x: 0.85,
    y: 1.92,
    w: 2.8,
    h: 0.25,
    fontFace: "DM Sans",
    fontSize: 9.5,
    bold: true,
    color: COLORS.orange,
  });
  slide.addText(
    [
      { text: "Problem ID:\n", options: { bold: true, color: COLORS.sage, fontSize: 10 } },
      { text: "FIN02\n\n", options: { bold: true, color: COLORS.white, fontSize: 14 } },
      { text: "Domain:\n", options: { bold: true, color: COLORS.sage, fontSize: 10 } },
      { text: "FinTech for Social Good\n\n", options: { bold: true, color: COLORS.white, fontSize: 13 } },
      { text: "Team Brain dead:\n", options: { bold: true, color: COLORS.sage, fontSize: 10 } },
      { text: "Bhavya Durgani\nJinay Bhatt", options: { color: COLORS.white, fontSize: 12 } },
    ],
    { x: 0.85, y: 2.25, w: 2.8, h: 2.4, fontFace: "DM Sans" }
  );

  // Right Top Card: The Problem
  addCard(slide, 4.15, 1.72, 5.25, 1.48);
  slide.addText("The Financial Literacy Gap", {
    x: 4.4,
    y: 1.88,
    w: 4.75,
    h: 0.3,
    fontFace: "Georgia",
    fontSize: 15,
    bold: true,
    color: COLORS.green,
  });
  slide.addText(
    "People with limited financial literacy struggle to see how everyday money choices—spending surplus income, taking high-interest loans, or missing payments—compound into long-term financial stress.",
    {
      x: 4.4,
      y: 2.24,
      w: 4.75,
      h: 0.85,
      fontFace: "DM Sans",
      fontSize: 11.5,
      color: COLORS.text,
    }
  );

  // Right Bottom Card: Why People Struggle
  addCard(slide, 4.15, 3.38, 5.25, 1.49);
  slide.addText("Why Consequences Are Hard to Grasp", {
    x: 4.4,
    y: 3.54,
    w: 4.75,
    h: 0.3,
    fontFace: "Georgia",
    fontSize: 15,
    bold: true,
    color: COLORS.green,
  });
  slide.addText(
    "• Static advice feels abstract without personal context\n• Compound interest, EMI costs, and inflation are invisible day-to-day\n• Real-world mistakes are expensive; learners need a safe sandbox",
    {
      x: 4.4,
      y: 3.9,
      w: 4.75,
      h: 0.85,
      fontFace: "DM Sans",
      fontSize: 11.5,
      color: COLORS.text,
    }
  );
}

// =========================================================================
// SLIDE 2: PROPOSED SOLUTION
// =========================================================================
{
  const slide = pptx.addSlide();
  addSlideChrome(slide, 2, "Slide 2 · Proposed Solution");

  slide.addText("Introducing MoneyWise", {
    x: 0.6,
    y: 0.65,
    w: 8.8,
    h: 0.52,
    fontFace: "Georgia",
    fontSize: 28,
    bold: true,
    color: COLORS.green,
  });

  slide.addText(
    "An interactive, story-based financial decision simulator with deterministic math and transparent assumptions.",
    {
      x: 0.6,
      y: 1.18,
      w: 8.8,
      h: 0.3,
      fontFace: "DM Sans",
      fontSize: 12.5,
      color: COLORS.muted,
    }
  );

  // Workflow Diagram (4 steps)
  const steps = [
    { num: "1", title: "Choose Story", desc: "Pick 1 of 4 real-life scenarios" },
    { num: "2", title: "Make Decision", desc: "Allocate surplus, save, or borrow" },
    { num: "3", title: "Calculate Effects", desc: "EMI, interest, inflation & fees" },
    { num: "4", title: "Learn & Debrief", desc: "Charts, mistakes & takeaways" },
  ];

  steps.forEach((st, idx) => {
    const x = 0.6 + idx * 2.28;
    addCard(slide, x, 1.68, 2.0, 1.25, {
      fill: idx === 3 ? COLORS.green : COLORS.card,
      border: idx === 3 ? COLORS.green : COLORS.sage,
    });
    slide.addText(`STEP ${st.num}`, {
      x: x + 0.15,
      y: 1.8,
      w: 1.7,
      h: 0.2,
      fontFace: "DM Sans",
      fontSize: 9,
      bold: true,
      color: COLORS.orange,
    });
    slide.addText(st.title, {
      x: x + 0.15,
      y: 2.04,
      w: 1.7,
      h: 0.28,
      fontFace: "Georgia",
      fontSize: 13.5,
      bold: true,
      color: idx === 3 ? COLORS.white : COLORS.green,
    });
    slide.addText(st.desc, {
      x: x + 0.15,
      y: 2.36,
      w: 1.7,
      h: 0.45,
      fontFace: "DM Sans",
      fontSize: 10,
      color: idx === 3 ? COLORS.bgMuted : COLORS.muted,
    });

    if (idx < 3) {
      slide.addText("→", {
        x: x + 2.0,
        y: 2.08,
        w: 0.28,
        h: 0.35,
        fontFace: "DM Sans",
        fontSize: 18,
        bold: true,
        color: COLORS.orange,
        align: "center",
      });
    }
  });

  // 4 Stories Grid
  const stories = [
    {
      title: "The Monthly Salary",
      detail: "₹20,000 paycheck, ₹9,000 surplus, emergency buffer vs. EMI gadgets.",
    },
    {
      title: "The Unexpected Emergency",
      detail: "₹10,000 crisis with ₹12,000 saved; loan interest & default penalties.",
    },
    {
      title: "The Seasonal Worker",
      detail: "Irregular income (₹25k → ₹5k) smoothed across ₹10k monthly needs.",
    },
    {
      title: "Buy Now or Save Later",
      detail: "₹40,000 laptop: 18% EMI vs. 7% savings & 6% inflation math.",
    },
  ];

  stories.forEach((s, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 0.6 + col * 4.52;
    const y = 3.18 + row * 0.92;
    addCard(slide, x, y, 4.28, 0.78);
    slide.addText(s.title, {
      x: x + 0.18,
      y: y + 0.1,
      w: 3.9,
      h: 0.24,
      fontFace: "Georgia",
      fontSize: 12.5,
      bold: true,
      color: COLORS.green,
    });
    slide.addText(s.detail, {
      x: x + 0.18,
      y: y + 0.38,
      w: 3.9,
      h: 0.32,
      fontFace: "DM Sans",
      fontSize: 10,
      color: COLORS.muted,
    });
  });
}

// =========================================================================
// SLIDE 3: TARGET USERS
// =========================================================================
{
  const slide = pptx.addSlide();
  addSlideChrome(slide, 3, "Slide 3 · Target Users");

  slide.addText("Who MoneyWise Is Built For", {
    x: 0.6,
    y: 0.65,
    w: 8.8,
    h: 0.52,
    fontFace: "Georgia",
    fontSize: 28,
    bold: true,
    color: COLORS.green,
  });

  const personas = [
    {
      group: "Students",
      need: "Learn budgeting, delayed gratification, and inflation before entering the workforce.",
    },
    {
      group: "Young Working Professionals",
      need: "Balance lifestyle spending, emergency buffers, and EMI temptations on early salaries.",
    },
    {
      group: "First-Time Earners",
      need: "Understand how fixed expenses and monthly savings habits compound over time.",
    },
    {
      group: "Limited Financial Literacy",
      need: "Grasp interest, default fees, and borrowing risks through plain-language stories.",
    },
    {
      group: "Seasonal & Variable-Income Workers",
      need: "Practice saving peak-month surpluses to survive lean off-season months debt-free.",
    },
  ];

  personas.forEach((p, idx) => {
    const isBottomWide = idx === 4;
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = isBottomWide ? 0.6 : 0.6 + col * 4.52;
    const y = 1.4 + row * 1.22;
    const w = isBottomWide ? 8.8 : 4.28;

    addCard(slide, x, y, w, 1.04);
    slide.addShape(pptx.ShapeType.rect, {
      x,
      y,
      w: 0.08,
      h: 1.04,
      fill: { color: idx % 2 === 0 ? COLORS.green : COLORS.orange },
      line: { color: idx % 2 === 0 ? COLORS.green : COLORS.orange },
    });
    slide.addText(p.group, {
      x: x + 0.24,
      y: y + 0.14,
      w: w - 0.4,
      h: 0.28,
      fontFace: "Georgia",
      fontSize: 14,
      bold: true,
      color: COLORS.green,
    });
    slide.addText(p.need, {
      x: x + 0.24,
      y: y + 0.46,
      w: w - 0.4,
      h: 0.46,
      fontFace: "DM Sans",
      fontSize: 11,
      color: COLORS.text,
    });
  });
}

// =========================================================================
// SLIDE 4: TECHNICAL APPROACH
// =========================================================================
{
  const slide = pptx.addSlide();
  addSlideChrome(slide, 4, "Slide 4 · Technical Approach");

  slide.addText("Full-Stack Architecture & Calculation Engine", {
    x: 0.6,
    y: 0.65,
    w: 8.8,
    h: 0.52,
    fontFace: "Georgia",
    fontSize: 26,
    bold: true,
    color: COLORS.green,
  });

  // Architecture Flow Diagram
  const layers = [
    { title: "Frontend UI", items: "Next.js App Router\nReact 19 · TypeScript\nTailwind CSS · Recharts\nFramer Motion", color: COLORS.card },
    { title: "Server & Auth", items: "Next.js API Routes\nZod Input Validation\nbcryptjs Hashing\nHTTP-Only Sessions", color: COLORS.card },
    { title: "Finance Engine", items: "Simple & Compound\nEMI & Savings Growth\nInflation & Default\nUnit Tested (Vitest)", color: COLORS.bgMuted },
    { title: "Neon + Drizzle", items: "Neon PostgreSQL\nDrizzle ORM Schema\nTransactional Writes\n7 Relational Tables", color: COLORS.green },
  ];

  layers.forEach((layer, idx) => {
    const x = 0.6 + idx * 2.28;
    const isDark = idx === 3;
    addCard(slide, x, 1.38, 2.0, 2.1, {
      fill: layer.color,
      border: isDark ? COLORS.green : COLORS.border,
    });
    slide.addText(layer.title, {
      x: x + 0.14,
      y: 1.54,
      w: 1.72,
      h: 0.3,
      fontFace: "Georgia",
      fontSize: 13,
      bold: true,
      color: isDark ? COLORS.orange : COLORS.green,
    });
    slide.addText(layer.items, {
      x: x + 0.14,
      y: 1.94,
      w: 1.72,
      h: 1.35,
      fontFace: "DM Sans",
      fontSize: 10.5,
      color: isDark ? COLORS.white : COLORS.text,
    });
    if (idx < 3) {
      slide.addText("→", {
        x: x + 2.0,
        y: 2.2,
        w: 0.28,
        h: 0.35,
        fontFace: "DM Sans",
        fontSize: 18,
        bold: true,
        color: COLORS.orange,
        align: "center",
      });
    }
  });

  // Decision Processing Flow Card
  addCard(slide, 0.6, 3.7, 8.8, 1.25);
  slide.addText("How User Decisions Are Processed & Stored", {
    x: 0.82,
    y: 3.84,
    w: 8.3,
    h: 0.28,
    fontFace: "Georgia",
    fontSize: 14,
    bold: true,
    color: COLORS.green,
  });
  slide.addText(
    "1. Client submits { sessionId, nodeId, choiceKey } to POST /api/gameplay/decide.\n" +
      "2. Server verifies session ownership, validates current node, and computes financial deltas in TypeScript.\n" +
      "3. Drizzle transaction updates gameplay_sessions, appends to decisions, and generates learning_reports at completion.",
    {
      x: 0.82,
      y: 4.16,
      w: 8.3,
      h: 0.72,
      fontFace: "DM Sans",
      fontSize: 10.5,
      color: COLORS.text,
    }
  );
}

// =========================================================================
// SLIDE 5: MARKET & BUSINESS POTENTIAL
// =========================================================================
{
  const slide = pptx.addSlide();
  addSlideChrome(slide, 5, "Slide 5 · Market & Business Potential");

  slide.addText("Adoption Pathways & Social Impact", {
    x: 0.6,
    y: 0.65,
    w: 8.8,
    h: 0.52,
    fontFace: "Georgia",
    fontSize: 28,
    bold: true,
    color: COLORS.green,
  });

  // Left: Current Capabilities
  addCard(slide, 0.6, 1.4, 4.2, 3.45);
  slide.addText("CURRENT CAPABILITIES (BUILT TODAY)", {
    x: 0.85,
    y: 1.58,
    w: 3.7,
    h: 0.25,
    fontFace: "DM Sans",
    fontSize: 9.5,
    bold: true,
    color: COLORS.green,
  });
  slide.addText(
    "• Free, web-based financial literacy simulator\n\n" +
      "• Ready for college orientation & student workshops\n\n" +
      "• Transparent INR scenarios with zero real-money risk\n\n" +
      "• Persistent individual progress & learning reports",
    {
      x: 0.85,
      y: 1.98,
      w: 3.7,
      h: 2.6,
      fontFace: "DM Sans",
      fontSize: 11.5,
      color: COLORS.text,
    }
  );

  // Right: Future Opportunities
  addCard(slide, 5.2, 1.4, 4.2, 3.45, { fill: COLORS.bgMuted });
  slide.addText("FUTURE INSTITUTIONAL OPPORTUNITIES", {
    x: 5.45,
    y: 1.58,
    w: 3.7,
    h: 0.25,
    fontFace: "DM Sans",
    fontSize: 9.5,
    bold: true,
    color: COLORS.orange,
  });
  slide.addText(
    "• Colleges & Universities: Embed into life-skills curricula\n\n" +
      "• NGOs & Community Programs: Run guided financial literacy camps\n\n" +
      "• Financial Awareness Workshops: Interactive group sessions\n\n" +
      "• Institutional Licensing & Partnerships: Custom scenario packs for education initiatives",
    {
      x: 5.45,
      y: 1.98,
      w: 3.7,
      h: 2.6,
      fontFace: "DM Sans",
      fontSize: 11.5,
      color: COLORS.text,
    }
  );
}

// =========================================================================
// SLIDE 6: SCALABILITY & FUTURE SCOPE
// =========================================================================
{
  const slide = pptx.addSlide();
  addSlideChrome(slide, 6, "Slide 6 · Scalability & Future Scope");

  slide.addText("Planned Future Enhancements", {
    x: 0.6,
    y: 0.65,
    w: 8.8,
    h: 0.52,
    fontFace: "Georgia",
    fontSize: 28,
    bold: true,
    color: COLORS.green,
  });

  slide.addText(
    "Note: Items below represent future roadmap enhancements beyond the current 4-story MVP.",
    {
      x: 0.6,
      y: 1.18,
      w: 8.8,
      h: 0.28,
      fontFace: "DM Sans",
      fontSize: 11,
      italic: true,
      color: COLORS.muted,
    }
  );

  const roadmap = [
    { title: "Regional Languages", desc: "Gujarati, Hindi, and additional Indian languages for wider reach." },
    { title: "More Financial Stories", desc: "Insurance, digital fraud awareness, and retirement basics." },
    { title: "Teacher Dashboards", desc: "Cohort progress tracking for colleges, NGOs, and trainers." },
    { title: "Gamification & Challenges", desc: "Badges, streaks, and multiplayer classroom financial challenges." },
    { title: "Personalized Learning Paths", desc: "Adaptive story recommendations based on weak areas." },
    { title: "Offline & Dynamic Scenarios", desc: "PWA offline mode and AI-assisted scenario authoring tools." },
  ];

  roadmap.forEach((item, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const x = 0.6 + col * 3.0;
    const y = 1.64 + row * 1.62;
    addCard(slide, x, y, 2.8, 1.4);
    slide.addText(item.title, {
      x: x + 0.18,
      y: y + 0.18,
      w: 2.44,
      h: 0.3,
      fontFace: "Georgia",
      fontSize: 13.5,
      bold: true,
      color: COLORS.green,
    });
    slide.addText(item.desc, {
      x: x + 0.18,
      y: y + 0.54,
      w: 2.44,
      h: 0.72,
      fontFace: "DM Sans",
      fontSize: 10.5,
      color: COLORS.text,
    });
  });
}

// =========================================================================
// SLIDE 7: IF WE HAD MORE TIME
// =========================================================================
{
  const slide = pptx.addSlide();
  addSlideChrome(slide, 7, "Slide 7 · If We Had More Time");

  slide.addText("Next Steps With Additional Development Time", {
    x: 0.6,
    y: 0.65,
    w: 8.8,
    h: 0.52,
    fontFace: "Georgia",
    fontSize: 26,
    bold: true,
    color: COLORS.green,
  });

  addCard(slide, 0.6, 1.38, 8.8, 2.35);
  slide.addText(
    "• Deeper Multi-Branching Scenarios: 12-month continuous life simulations with compounding side-effects\n" +
      "• Expanded Regional Language Support: Full Gujarati and Hindi localization with voice narration\n" +
      "• Enhanced Accessibility: Screen-reader tuning, high-contrast mode, and keyboard-first gameplay\n" +
      "• Comprehensive Financial Simulations: Tax basics, health insurance deductibles, and SIP comparisons\n" +
      "• Advanced Progress Analytics & Real Learner Testing: Field testing with students and first-time earners",
    {
      x: 0.85,
      y: 1.56,
      w: 8.3,
      h: 2.0,
      fontFace: "DM Sans",
      fontSize: 11.5,
      color: COLORS.text,
    }
  );

  // Closing Banner
  addCard(slide, 0.6, 3.92, 8.8, 1.05, { fill: COLORS.green, border: COLORS.green });
  slide.addText(
    "\"MoneyWise — Make Better Decisions Today for a Better Financial Tomorrow.\"",
    {
      x: 0.85,
      y: 4.06,
      w: 8.3,
      h: 0.36,
      fontFace: "Georgia",
      fontSize: 15,
      bold: true,
      color: COLORS.white,
      align: "center",
    }
  );
  slide.addText("Team Brain dead  ·  Bhavya Durgani  |  Jinay Bhatt", {
    x: 0.85,
    y: 4.5,
    w: 8.3,
    h: 0.3,
    fontFace: "DM Sans",
    fontSize: 11.5,
    bold: true,
    color: COLORS.orange,
    align: "center",
  });
}

const outDir = path.resolve(process.cwd(), "docs");
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, "MoneyWise_HACKDAY_2.0_Presentation.pptx");

await pptx.writeFile({ fileName: outPath });
console.log(`Generated 7-slide presentation at: ${outPath}`);
