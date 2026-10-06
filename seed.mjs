import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from './generated/prisma/client.js';

// Setup adapter
const adapter = new PrismaMariaDb({
  host: process.env.DATABASE_HOST,
  user: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
  connectionLimit: 10,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Starting database seed script (mjs)...');
  console.log('📡 Database Host:', process.env.DATABASE_HOST);

  const hashedPassword = await bcrypt.hash('123123123', 10);
  const hashedGuestPassword = await bcrypt.hash('12345678', 10);

  // 1. Seed Main Admin
  const adminUser = await prisma.admin.upsert({
    where: { email: 'miznaansari@gmail.com' },
    update: {
      name: 'Mohd Mizna Ansari',
      password: hashedPassword,
      role: 'admin',
      is_active: true,
    },
    create: {
      name: 'Mohd Mizna Ansari',
      email: 'miznaansari@gmail.com',
      password: hashedPassword,
      role: 'admin',
      is_active: true,
    },
  });
  console.log('✅ Admin user created/updated:', adminUser.email, `(Role: ${adminUser.role})`);

  // 2. Seed Guest
  const guestUser = await prisma.admin.upsert({
    where: { email: 'guest@gmail.com' },
    update: {
      name: 'Demo Guest',
      password: hashedGuestPassword,
      role: 'guest',
      is_active: true,
    },
    create: {
      name: 'Demo Guest',
      email: 'guest@gmail.com',
      password: hashedGuestPassword,
      role: 'guest',
      is_active: true,
    },
  });
  console.log('✅ Guest user created/updated:', guestUser.email, `(Role: ${guestUser.role})`);

  // 3. Seed Projects
  const project1 = await prisma.project.upsert({
    where: { slug: 'e-passbook' },
    update: {
      title: 'E-Passbook',
      description: 'Developed a digital passbook management system using Next.js and Prisma. Implemented database integration and transaction management with a responsive user interface for managing passbook-related information.',
      shortDesc: 'Digital Passbook Management System with transaction tracking',
      category: 'Full Stack / FinTech',
      thumbnail: 'https://pub-98fe977e51154a5898d8174dbd4551f5.r2.dev/epassbook.png',
      techStack: ['Next.js', 'Prisma', 'MySQL', 'Tailwind CSS'],
      liveUrl: 'https://epassbook-nextjs.vercel.app/',
      isFeatured: true,
      isPublished: true,
    },
    create: {
      title: 'E-Passbook',
      slug: 'e-passbook',
      description: 'Developed a digital passbook management system using Next.js and Prisma. Implemented database integration and transaction management with a responsive user interface for managing passbook-related information.',
      shortDesc: 'Digital Passbook Management System with transaction tracking',
      category: 'Full Stack / FinTech',
      thumbnail: 'https://pub-98fe977e51154a5898d8174dbd4551f5.r2.dev/epassbook.png',
      techStack: ['Next.js', 'Prisma', 'MySQL', 'Tailwind CSS'],
      liveUrl: 'https://epassbook-nextjs.vercel.app/',
      isFeatured: true,
      isPublished: true,
    },
  });

  const project2 = await prisma.project.upsert({
    where: { slug: 'shieldking' },
    update: {
      title: 'ShieldKing',
      description: 'Developed a full-stack e-commerce platform with Next.js. Implemented product browsing, cart, orders, authentication and product management. Added order tracking and responsive user interfaces.',
      shortDesc: 'Full-Stack E-Commerce Website with live order tracking',
      category: 'E-Commerce',
      thumbnail: 'https://pub-98fe977e51154a5898d8174dbd4551f5.r2.dev/shieldking.png',
      techStack: ['Next.js', 'React', 'E-Commerce', 'Authentication', 'Tailwind CSS'],
      liveUrl: 'https://shieldking.com.au/',
      startedAt: new Date('2026-03-01'),
      completedAt: new Date('2026-03-31'),
      isFeatured: true,
      isPublished: true,
    },
    create: {
      title: 'ShieldKing',
      slug: 'shieldking',
      description: 'Developed a full-stack e-commerce platform with Next.js. Implemented product browsing, cart, orders, authentication and product management. Added order tracking and responsive user interfaces.',
      shortDesc: 'Full-Stack E-Commerce Website with live order tracking',
      category: 'E-Commerce',
      thumbnail: 'https://pub-98fe977e51154a5898d8174dbd4551f5.r2.dev/shieldking.png',
      techStack: ['Next.js', 'React', 'E-Commerce', 'Authentication', 'Tailwind CSS'],
      liveUrl: 'https://shieldking.com.au/',
      startedAt: new Date('2026-03-01'),
      completedAt: new Date('2026-03-31'),
      isFeatured: true,
      isPublished: true,
    },
  });

  const project3 = await prisma.project.upsert({
    where: { slug: 'alienmail' },
    update: {
      title: 'AlienMail',
      description: 'High-volume email delivery and automated queue processing system. Engineered with Next.js, Prisma, Redis, and BullMQ for asynchronous job scheduling, template rendering, and resilient background mail pipelines.',
      shortDesc: 'High-volume email delivery and asynchronous queue engine',
      category: 'Backend & Queues / Infrastructure',
      thumbnail: 'https://pub-98fe977e51154a5898d8174dbd4551f5.r2.dev/alienmail.png',
      techStack: ['Next.js', 'Prisma', 'Redis', 'BullMQ', 'Node.js', 'Tailwind CSS'],
      liveUrl: 'https://alienmail.io/',
      startedAt: new Date('2025-12-01'),
      completedAt: new Date('2025-12-30'),
      isFeatured: true,
      isPublished: true,
    },
    create: {
      title: 'AlienMail',
      slug: 'alienmail',
      description: 'High-volume email delivery and automated queue processing system. Engineered with Next.js, Prisma, Redis, and BullMQ for asynchronous job scheduling, template rendering, and resilient background mail pipelines.',
      shortDesc: 'High-volume email delivery and asynchronous queue engine',
      category: 'Backend & Queues / Infrastructure',
      thumbnail: 'https://pub-98fe977e51154a5898d8174dbd4551f5.r2.dev/alienmail.png',
      techStack: ['Next.js', 'Prisma', 'Redis', 'BullMQ', 'Node.js', 'Tailwind CSS'],
      liveUrl: 'https://alienmail.io/',
      startedAt: new Date('2025-12-01'),
      completedAt: new Date('2025-12-30'),
      isFeatured: true,
      isPublished: true,
    },
  });

  const project4 = await prisma.project.upsert({
    where: { slug: 'clonespotify' },
    update: {
      title: 'Spotify Clone',
      description: 'Pixel-perfect audio streaming player built with React. Features audio playback controls, playlist selection, interactive seekbar, volume modulation, responsive album grids, and pure client-side state handling.',
      shortDesc: 'Music streaming player and web audio interface built with React',
      category: 'Frontend UI / Audio Player',
      thumbnail: 'https://pub-98fe977e51154a5898d8174dbd4551f5.r2.dev/spotify.png',
      techStack: ['React.js', 'JavaScript', 'HTML5', 'CSS3', 'Audio Player'],
      liveUrl: 'https://clonespotify-navy.vercel.app/',
      startedAt: new Date('2025-05-01'),
      completedAt: new Date('2025-05-20'),
      isFeatured: false,
      isPublished: true,
    },
    create: {
      title: 'Spotify Clone',
      slug: 'clonespotify',
      description: 'Pixel-perfect audio streaming player built with React. Features audio playback controls, playlist selection, interactive seekbar, volume modulation, responsive album grids, and pure client-side state handling.',
      shortDesc: 'Music streaming player and web audio interface built with React',
      category: 'Frontend UI / Audio Player',
      thumbnail: 'https://pub-98fe977e51154a5898d8174dbd4551f5.r2.dev/spotify.png',
      techStack: ['React.js', 'JavaScript', 'HTML5', 'CSS3', 'Audio Player'],
      liveUrl: 'https://clonespotify-navy.vercel.app/',
      startedAt: new Date('2025-05-01'),
      completedAt: new Date('2025-05-20'),
      isFeatured: false,
      isPublished: true,
    },
  });

  const project5 = await prisma.project.upsert({
    where: { slug: 'ekmc' },
    update: {
      title: 'EKMC Restaurant Terminal',
      description: 'Enterprise kitchen and order management terminal developed for A2D Eats Pvt. Ltd. Implemented using React and IndexedDB for zero-latency local caching, offline-first reliability, and real-time order sync with backend APIs.',
      shortDesc: 'Offline-first restaurant order terminal powered by React & IndexedDB',
      category: 'Enterprise / Offline-First POS',
      thumbnail: 'https://pub-98fe977e51154a5898d8174dbd4551f5.r2.dev/ekmc.png',
      techStack: ['React.js', 'IndexedDB', 'REST APIs', 'MUI', 'Client Storage'],
      liveUrl: 'https://ekmc.a2deats.com/',
      startedAt: new Date('2025-04-01'),
      completedAt: new Date('2025-04-30'),
      organization: 'A2D Eats Pvt. Ltd.',
      isFeatured: true,
      isPublished: true,
    },
    create: {
      title: 'EKMC Restaurant Terminal',
      slug: 'ekmc',
      description: 'Enterprise kitchen and order management terminal developed for A2D Eats Pvt. Ltd. Implemented using React and IndexedDB for zero-latency local caching, offline-first reliability, and real-time order sync with backend APIs.',
      shortDesc: 'Offline-first restaurant order terminal powered by React & IndexedDB',
      category: 'Enterprise / Offline-First POS',
      thumbnail: 'https://pub-98fe977e51154a5898d8174dbd4551f5.r2.dev/ekmc.png',
      techStack: ['React.js', 'IndexedDB', 'REST APIs', 'MUI', 'Client Storage'],
      liveUrl: 'https://ekmc.a2deats.com/',
      startedAt: new Date('2025-04-01'),
      completedAt: new Date('2025-04-30'),
      organization: 'A2D Eats Pvt. Ltd.',
      isFeatured: true,
      isPublished: true,
    },
  });

  const project6 = await prisma.project.upsert({
    where: { slug: 'chatwithfriend' },
    update: {
      title: 'ChatWithFriend',
      description: 'Full-stack real-time messaging application built on the MERN stack. Integrates MongoDB, Express, React, and Node.js with instant room connections, live message feeds, user authentication, and responsive communication channels.',
      shortDesc: 'Real-time messaging platform built with the MERN stack',
      category: 'Full Stack / MERN Real-Time',
      thumbnail: 'https://pub-98fe977e51154a5898d8174dbd4551f5.r2.dev/chatwithfriend.png',
      techStack: ['MERN Stack', 'MongoDB', 'Express.js', 'React.js', 'Node.js'],
      liveUrl: 'https://chatwithfriend.vercel.app/',
      startedAt: new Date('2025-01-01'),
      completedAt: new Date('2025-01-25'),
      isFeatured: false,
      isPublished: true,
    },
    create: {
      title: 'ChatWithFriend',
      slug: 'chatwithfriend',
      description: 'Full-stack real-time messaging application built on the MERN stack. Integrates MongoDB, Express, React, and Node.js with instant room connections, live message feeds, user authentication, and responsive communication channels.',
      shortDesc: 'Real-time messaging platform built with the MERN stack',
      category: 'Full Stack / MERN Real-Time',
      thumbnail: 'https://pub-98fe977e51154a5898d8174dbd4551f5.r2.dev/chatwithfriend.png',
      techStack: ['MERN Stack', 'MongoDB', 'Express.js', 'React.js', 'Node.js'],
      liveUrl: 'https://chatwithfriend.vercel.app/',
      startedAt: new Date('2025-01-01'),
      completedAt: new Date('2025-01-25'),
      isFeatured: false,
      isPublished: true,
    },
  });
  console.log('✅ Projects seeded:', project1.title, project2.title, project3.title, project4.title, project5.title, project6.title);

  // 4. Seed Experiences
  const exp1 = await prisma.experience.upsert({
    where: { id: 'exp-a2d-fullstack' },
    update: {
      company: 'A2D Eats Pvt. Ltd.',
      role: 'Full Stack Developer',
      employmentType: 'Full-Time',
      startDate: new Date('2025-10-01'),
      isCurrent: true,
      description: 'Build and maintain full-stack web applications using Next.js, React, Prisma and MySQL. Develop responsive user interfaces and integrate frontend applications with backend APIs. Use BullMQ for background jobs and asynchronous processing of high-volume tasks.',
      techStack: ['Next.js', 'React', 'Prisma', 'MySQL', 'BullMQ', 'Redis'],
      isPublished: true,
    },
    create: {
      id: 'exp-a2d-fullstack',
      company: 'A2D Eats Pvt. Ltd.',
      role: 'Full Stack Developer',
      employmentType: 'Full-Time',
      startDate: new Date('2025-10-01'),
      isCurrent: true,
      description: 'Build and maintain full-stack web applications using Next.js, React, Prisma and MySQL. Develop responsive user interfaces and integrate frontend applications with backend APIs. Use BullMQ for background jobs and asynchronous processing of high-volume tasks.',
      techStack: ['Next.js', 'React', 'Prisma', 'MySQL', 'BullMQ', 'Redis'],
      isPublished: true,
    },
  });

  const exp2 = await prisma.experience.upsert({
    where: { id: 'exp-a2d-intern' },
    update: {
      company: 'A2D Eats Pvt. Ltd.',
      role: 'Frontend Developer Intern',
      employmentType: 'Internship',
      startDate: new Date('2025-04-01'),
      endDate: new Date('2025-09-30'),
      isCurrent: false,
      description: 'Built responsive and user-friendly interfaces using React.js and MUI. Integrated REST APIs and managed frontend data with IndexedDB. Worked on production-oriented frontend features and collaborated on application development.',
      techStack: ['React.js', 'MUI', 'REST APIs', 'IndexedDB', 'JavaScript'],
      isPublished: true,
    },
    create: {
      id: 'exp-a2d-intern',
      company: 'A2D Eats Pvt. Ltd.',
      role: 'Frontend Developer Intern',
      employmentType: 'Internship',
      startDate: new Date('2025-04-01'),
      endDate: new Date('2025-09-30'),
      isCurrent: false,
      description: 'Built responsive and user-friendly interfaces using React.js and MUI. Integrated REST APIs and managed frontend data with IndexedDB. Worked on production-oriented frontend features and collaborated on application development.',
      techStack: ['React.js', 'MUI', 'REST APIs', 'IndexedDB', 'JavaScript'],
      isPublished: true,
    },
  });
  console.log('✅ Experiences seeded:', exp1.role, exp2.role);

  console.log('\n🎉 Seed complete! Admin login ready: miznaansari@gmail.com / 123123123');
}

main()
  .then(async () => {
    await prisma.$disconnect();
    process.exit(0);
  })
  .catch(async (e) => {
    console.error('❌ Error during seed:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
