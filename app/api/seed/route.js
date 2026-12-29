import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { getAdmin } from "@/lib/admin-auth";
import { refreshSite } from "@/lib/site-content";

export async function GET() {
  return handleSeed();
}

export async function POST() {
  return handleSeed();
}

// Open only while the database has no admin yet. After that, an admin has to be signed in.
async function handleSeed() {
  try {
    if ((await prisma.admin.count({ where: { role: "admin" } })) > 0 && !(await getAdmin())?.canEdit) {
      return NextResponse.json({ success: false, error: "Sign in to the admin panel first." }, { status: 401 });
    }

    const hashedPassword = await bcrypt.hash("123123123", 10);
    const hashedGuestPassword = await bcrypt.hash("12345678", 10);

    // 1. Seed Main Admin: miznaansari@gmail.com
    const adminUser = await prisma.admin.upsert({
      where: { email: "miznaansari@gmail.com" },
      // The password stays as it is: running this again must not reset it.
      update: {
        name: "Mohd Mizna Ansari",
        role: "admin",
        is_active: true,
      },
      create: {
        name: "Mohd Mizna Ansari",
        email: "miznaansari@gmail.com",
        password: hashedPassword,
        role: "admin",
        is_active: true,
      },
    });

    // 2. Seed Guest Admin: guest@gmail.com
    const guestUser = await prisma.admin.upsert({
      where: { email: "guest@gmail.com" },
      update: {
        name: "Demo Guest",
        password: hashedGuestPassword,
        role: "guest",
        is_active: true,
      },
      create: {
        name: "Demo Guest",
        email: "guest@gmail.com",
        password: hashedGuestPassword,
        role: "guest",
        is_active: true,
      },
    });

    // 3. Complete Portfolio Project Catalog (6 Projects)
    const projectsData = [
      {
        slug: "e-passbook",
        title: "MonthlyMoney",
        description: "AI money assistant that groups every rupee by merchant, compares salary cycles and reads receipts. Built with Next.js and Prisma, with transaction management and a responsive user interface.",
        shortDesc: "AI money assistant that shows where your salary goes",
        category: "Full Stack / FinTech",
        thumbnail: "https://pub-98fe977e51154a5898d8174dbd4551f5.r2.dev/epassbook.png",
        techStack: ["Next.js", "Prisma", "MySQL", "Tailwind CSS"],
        liveUrl: "https://epassbook-nextjs.vercel.app/",
        startedAt: new Date("2026-06-01"),
        completedAt: new Date("2026-06-25"),
        isFeatured: true,
        isPublished: true,
      },
      {
        slug: "shieldking",
        title: "ShieldKing",
        description: "Developed a full-stack e-commerce platform with Next.js. Implemented product browsing, cart, orders, authentication and product management. Added order tracking and responsive user interfaces.",
        shortDesc: "Full-Stack E-Commerce Website with live order tracking",
        category: "Full Stack / E-Commerce",
        thumbnail: "https://pub-98fe977e51154a5898d8174dbd4551f5.r2.dev/shieldking.png",
        techStack: ["Next.js", "React", "E-Commerce", "Authentication", "Tailwind CSS"],
        liveUrl: "https://shieldking.com.au/",
        startedAt: new Date("2026-03-01"),
        completedAt: new Date("2026-03-31"),
        isFeatured: true,
        isPublished: true,
      },
      {
        slug: "alienmail",
        title: "AlienMail",
        description: "High-volume email delivery and automated queue processing system. Engineered with Next.js, Prisma, Redis, and BullMQ for asynchronous job scheduling, template rendering, and resilient background mail pipelines.",
        shortDesc: "High-volume email delivery and asynchronous queue engine",
        category: "Backend & Queues / Infrastructure",
        thumbnail: "https://pub-98fe977e51154a5898d8174dbd4551f5.r2.dev/alienmail.png",
        techStack: ["Next.js", "Prisma", "Redis", "BullMQ", "Node.js", "Tailwind CSS"],
        liveUrl: "https://alienmail.io/",
        startedAt: new Date("2025-12-01"),
        completedAt: new Date("2025-12-30"),
        isFeatured: true,
        isPublished: true,
      },
      {
        slug: "clonespotify",
        title: "Spotify Clone",
        description: "Pixel-perfect audio streaming player built with React. Features audio playback controls, playlist selection, interactive seekbar, volume modulation, responsive album grids, and pure client-side state handling.",
        shortDesc: "Music streaming player and web audio interface built with React",
        category: "Frontend UI / Audio Player",
        thumbnail: "https://pub-98fe977e51154a5898d8174dbd4551f5.r2.dev/spotify.png",
        techStack: ["React.js", "JavaScript", "HTML5", "CSS3", "Audio Player"],
        liveUrl: "https://clonespotify-navy.vercel.app/",
        startedAt: new Date("2025-05-01"),
        completedAt: new Date("2025-05-20"),
        isFeatured: false,
        isPublished: true,
      },
      {
        slug: "ekmc",
        title: "EKMC Restaurant Terminal",
        description: "Enterprise kitchen and order management terminal developed for A2D Eats Pvt. Ltd. Implemented using React and IndexedDB for zero-latency local caching, offline-first reliability, and real-time order sync with backend APIs.",
        shortDesc: "Offline-first restaurant order terminal powered by React & IndexedDB",
        category: "Enterprise / Offline-First POS",
        thumbnail: "https://pub-98fe977e51154a5898d8174dbd4551f5.r2.dev/ekmc.png",
        techStack: ["React.js", "IndexedDB", "REST APIs", "MUI", "Client Storage"],
        liveUrl: "https://ekmc.a2deats.com/",
        startedAt: new Date("2025-04-01"),
        completedAt: new Date("2025-04-30"),
        organization: "A2D Eats Pvt. Ltd.",
        isFeatured: true,
        isPublished: true,
      },
      {
        slug: "chatwithfriend",
        title: "ChatWithFriend",
        description: "Full-stack real-time messaging application built on the MERN stack. Integrates MongoDB, Express, React, and Node.js with instant room connections, live message feeds, user authentication, and responsive communication channels.",
        shortDesc: "Real-time messaging platform built with the MERN stack",
        category: "Full Stack / MERN Real-Time",
        thumbnail: "https://pub-98fe977e51154a5898d8174dbd4551f5.r2.dev/chatwithfriend.png",
        techStack: ["MERN Stack", "MongoDB", "Express.js", "React.js", "Node.js"],
        liveUrl: "https://chatwithfriend.vercel.app/",
        startedAt: new Date("2025-01-01"),
        completedAt: new Date("2025-01-25"),
        isFeatured: false,
        isPublished: true,
      },
    ];

    const seededProjects = [];
    for (const proj of projectsData) {
      const p = await prisma.project.upsert({
        where: { slug: proj.slug },
        update: proj,
        create: proj,
      });
      seededProjects.push(p.title);
    }

    // 4. Seed Verified Experience Records
    const exp1 = await prisma.experience.upsert({
      where: { id: "exp-a2d-fullstack" },
      update: {
        company: "A2D Eats Pvt. Ltd.",
        role: "Full Stack Developer",
        employmentType: "Full-Time",
        startDate: new Date("2025-10-01"),
        isCurrent: true,
        description: "Build and maintain full-stack web applications using Next.js, React, Prisma and MySQL. Develop responsive user interfaces and integrate frontend applications with backend APIs. Use BullMQ for background jobs and asynchronous processing of high-volume tasks.",
        techStack: ["Next.js", "React", "Prisma", "MySQL", "BullMQ", "Redis"],
        isPublished: true,
      },
      create: {
        id: "exp-a2d-fullstack",
        company: "A2D Eats Pvt. Ltd.",
        role: "Full Stack Developer",
        employmentType: "Full-Time",
        startDate: new Date("2025-10-01"),
        isCurrent: true,
        description: "Build and maintain full-stack web applications using Next.js, React, Prisma and MySQL. Develop responsive user interfaces and integrate frontend applications with backend APIs. Use BullMQ for background jobs and asynchronous processing of high-volume tasks.",
        techStack: ["Next.js", "React", "Prisma", "MySQL", "BullMQ", "Redis"],
        isPublished: true,
      },
    });

    const exp2 = await prisma.experience.upsert({
      where: { id: "exp-a2d-intern" },
      update: {
        company: "A2D Eats Pvt. Ltd.",
        role: "Frontend Developer Intern",
        employmentType: "Internship",
        startDate: new Date("2025-04-01"),
        endDate: new Date("2025-09-30"),
        isCurrent: false,
        description: "Built responsive and user-friendly interfaces using React.js and MUI. Integrated REST APIs and managed frontend data with IndexedDB. Worked on production-oriented frontend features and collaborated on application development.",
        techStack: ["React.js", "MUI", "REST APIs", "IndexedDB", "JavaScript"],
        isPublished: true,
      },
      create: {
        id: "exp-a2d-intern",
        company: "A2D Eats Pvt. Ltd.",
        role: "Frontend Developer Intern",
        employmentType: "Internship",
        startDate: new Date("2025-04-01"),
        endDate: new Date("2025-09-30"),
        isCurrent: false,
        description: "Built responsive and user-friendly interfaces using React.js and MUI. Integrated REST APIs and managed frontend data with IndexedDB. Worked on production-oriented frontend features and collaborated on application development.",
        techStack: ["React.js", "MUI", "REST APIs", "IndexedDB", "JavaScript"],
        isPublished: true,
      },
    });

    refreshSite();

    return NextResponse.json({
      success: true,
      message: "Database seeded successfully with 6 production projects and verified credentials!",
      admin: {
        email: adminUser.email,
        role: adminUser.role,
      },
      guest: {
        email: guestUser.email,
        role: guestUser.role,
      },
      totalProjectsSeeded: seededProjects.length,
      projectsSeeded: seededProjects,
      experienceSeeded: [exp1.role, exp2.role],
    });
  } catch (error) {
    console.error("[Seed API Error]:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to seed database",
      },
      { status: 500 }
    );
  }
}
