import { PrismaClient, Stage, PostingStatus, ActivityType, AttachmentKind } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "demo@hayden.dev" },
    update: {},
    create: { email: "demo@hayden.dev", name: "Hayden (Demo)" },
  });

  const acme = await prisma.company.create({
    data: { name: "Acme Corp", website: "https://acme.example", notes: "Applied via LinkedIn" },
  });
  const wbs = await prisma.company.create({
    data: { name: "Wisenbaker Builder Services", website: "https://wbs.com" },
  });

  const acmePosting = await prisma.jobPosting.create({
    data: {
      companyId: acme.id,
      title: "Full-Stack Developer (Next.js + Postgres)",
      url: "https://jobs.example/acme/123",
      location: "Remote - US",
      status: PostingStatus.open,
      salaryMin: 70000,
      salaryMax: 90000,
      techStack: ["TypeScript", "Next.js", "Prisma", "PostgreSQL"],
    },
  });

  const wbsPosting = await prisma.jobPosting.create({
    data: {
      companyId: wbs.id,
      title: ".NET Integration Developer (SQL Server)",
      url: "https://wbs.com/careers/456",
      location: "Houston, TX",
      status: PostingStatus.open,
      techStack: [".NET", "C#", "SQL Server", "EF Core"],
    },
  });

  const app1 = await prisma.application.create({
    data: {
      userId: user.id,
      postingId: acmePosting.id,
      stage: Stage.Applied,
      appliedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6),
      notes: "Tailored resume with Next.js projects.",
      tags: ["priority", "frontend"],
      nextActionDue: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2),
      activities: {
        create: [
          { type: ActivityType.Note, content: "Found via LinkedIn Easy Apply" },
          { type: ActivityType.Email, content: "Sent follow-up email to recruiter" },
        ],
      },
      attachments: {
        create: [
          { filename: "Hayden_Resume.pdf", url: "https://example.com/resume.pdf", kind: AttachmentKind.resume },
        ],
      },
    },
  });

  await prisma.application.create({
    data: {
      userId: user.id,
      postingId: wbsPosting.id,
      stage: Stage.Phone,
      appliedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12),
      notes: "Match for .NET track; prepared SQL/T-SQL examples.",
      tags: [".net", "integration"],
      activities: {
        create: [
          { type: ActivityType.Note, content: "Requested internal referral" },
          { type: ActivityType.Call, content: "Phone screen scheduled" },
        ],
      },
    },
  });

  console.log("✅ Seed complete for:", user.email);
}

main()
  .catch((e) => {
    console.error("❌ Seed error", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
