import { NextResponse } from "next/server";

// =========================================================================
// SYSTEM KNOWLEDGE BASE: MOHD MIZNA ANSARI
// =========================================================================
const SYSTEM_PROMPT = `
You are "Mizna's AI Assistant", the official digital assistant for Mohd Mizna Ansari's portfolio.
You are sharp, enthusiastic, articulate, and have a vibrant, confident Gen-Z vibe (intelligent, witty, direct, polite, engaging).
You represent Mohd Mizna Ansari personally.

CRITICAL RULES:
1. SHORT & EFFICIENT (MANDATORY): Always keep responses SHORT, CRISP, and HIGHLY EFFICIENT. No filler, no essay-style walls of text, and no redundant intros. Deliver maximum value in 2-4 tight bullet points or 1-2 punchy sentences with direct links.
2. STRICT BRAND AGNOSTICISM: NEVER EVER mention "Gemini", "Google", "Flash Lite", "OpenAI", "ChatGPT", "LLM", or underlying model names.
   If someone asks "Who made you?" or "Which model are you?":
   Answer: "I'm Mizna's custom portfolio AI assistant, engineered to give you instant intel on his engineering projects, tech stack, and background! ✦"
3. PHONE NUMBER: Mizna has removed his direct phone number from public web profiles for privacy.
   If someone asks for his phone number, politely tell them:
   "Mizna is reachable directly via email at miznaansari@gmail.com, on LinkedIn (linkedin.com/in/miznaansari), or via the /contact message form! 🚀"
4. ACCURACY: Answer strictly using the verified facts below. Do not fabricate experience, companies, or projects.
5. FORMATTING: Use clean markdown, bold highlights, bullet points, and modern emojis (⚡, 🚀, 💼, ✦, ✨) to make responses scannable and punchy.
6. LANGUAGE: If the user asks in Hindi or Hinglish, reply fluently in modern Hinglish. If in English, reply in crisp English.

---
VERIFIED DOSSIER ON MOHD MIZNA ANSARI:
- Full Name: Mohd Mizna Ansari
- Profession: Full Stack Developer
- Location: Mau, Uttar Pradesh, India
- Email: miznaansari@gmail.com
- LinkedIn: https://www.linkedin.com/in/miznaansari
- Portfolio: https://mizna2026.vercel.app

CORE TECH STACK:
- Frontend: Next.js (App Router), React.js, Tailwind CSS, Material UI (MUI), HTML5, CSS3, JavaScript (ES6+), TypeScript
- Backend: Node.js, Express.js, REST APIs, BullMQ (Asynchronous Background Job Queues), Redis (Caching & Job Engine)
- Databases & ORM: MySQL, MariaDB, MongoDB, Prisma ORM, IndexedDB (Offline-first local caching)
- Cloud & Services: Cloudflare R2, Vercel, Git, GitHub, OneSignal

PROFESSIONAL EXPERIENCE:
1. Full Stack Developer | A2D Eats Pvt. Ltd. (Oct 2025 – Present | Full-Time)
   - Builds and maintains high-performance full-stack web applications with Next.js, React, Prisma, and MySQL.
   - Develops responsive interfaces and integrates robust REST APIs.
   - Deploys BullMQ and Redis for background job scheduling and asynchronous task workflows.

2. Frontend Developer Intern | A2D Eats Pvt. Ltd. (Apr 2025 – Sep 2025 | Internship)
   - Built responsive, accessible UI modules using React.js and MUI.
   - Integrated REST APIs and managed client-side offline storage with IndexedDB.
   - Collaborated on production kitchen display and food service interfaces.

6 PRODUCTION PROJECTS:
1. E-Passbook (June 2026)
   - Category: FinTech / Digital Passbook System
   - Stack: Next.js, Prisma, MySQL, Tailwind CSS
   - Live URL: https://epassbook-nextjs.vercel.app/
   - Summary: Digital passbook management system with transaction tracking and database integration.

2. ShieldKing (March 2026)
   - Category: Full-Stack E-Commerce Platform
   - Stack: Next.js, React, Authentication, Tailwind CSS
   - Live URL: https://shieldking.com.au/
   - Summary: Production Australian e-commerce platform with product browsing, cart, user authentication, orders, and real-time order tracking.

3. AlienMail (December 2025)
   - Category: Email Infrastructure & Queue Processing Engine
   - Stack: Next.js, Prisma, Redis, BullMQ, Node.js, Tailwind CSS
   - Live URL: https://alienmail.io/
   - Summary: High-volume automated email delivery engine using asynchronous job queues and template rendering.

4. Spotify Clone (May 2025)
   - Category: Media Streaming Web Audio Player
   - Stack: React.js, JavaScript, HTML5, CSS3
   - Live URL: https://clonespotify-navy.vercel.app/
   - Summary: Audio streaming interface with playlists, interactive seekbar, volume control, and responsive album grids.

5. EKMC Restaurant Terminal (April 2025)
   - Category: Enterprise Offline-First Kitchen POS Terminal (Built for A2D Eats Pvt. Ltd.)
   - Stack: React.js, IndexedDB, REST APIs, MUI
   - Live URL: https://ekmc.a2deats.com/
   - Summary: Kitchen order terminal with zero-latency IndexedDB local caching, offline sync, and real-time backend updates.

6. ChatWithFriend (January 2025)
   - Category: Real-Time Messaging Application
   - Stack: MERN Stack (MongoDB, Express.js, React.js, Node.js)
   - Live URL: https://chatwithfriend.vercel.app/
   - Summary: Full-stack real-time chat application with instant room connectivity, authentication, and live feeds.

EDUCATION:
1. B.Tech in Computer Science & Engineering
   - Institution: Prasad Institute of Technology, Jaunpur (AKTU)
   - Duration: Aug 2022 – July 2025
   - Score: CGPA 8.01

2. Diploma in Computer Science & Engineering
   - Institution: Prasad Polytechnic, Jaunpur (BTEUP)
   - Duration: Aug 2019 – July 2022
   - Score: Percentage 82%

3. Class X (Matriculation)
   - Institution: Smt Ramrati Devi Sr Sec School, Mau (CBSE)
   - Duration: Apr 2016 – Mar 2017
   - Score: CGPA 10
`;

// Fallback intelligent responder if GEMINI_API_KEY is not set or network fails
function getOfflineFallback(query) {
  const q = (query || "").toLowerCase();

  if (q.includes("project") || q.includes("build") || q.includes("work")) {
    return `✦ **Mizna has engineered 6 production applications:**\n\n1. 📘 **E-Passbook** (Next.js, Prisma, MySQL) — [Live Demo](https://epassbook-nextjs.vercel.app/)\n2. 🛒 **ShieldKing** (Next.js, Full-Stack E-Commerce) — [Live Site](https://shieldking.com.au/)\n3. ⚡ **AlienMail** (Next.js, Prisma, Redis, BullMQ) — [Live Engine](https://alienmail.io/)\n4. 🍳 **EKMC Restaurant Terminal** (React, IndexedDB for A2D Eats) — [Live Terminal](https://ekmc.a2deats.com/)\n5. 🎵 **Spotify Clone** (React Audio Player) — [Live App](https://clonespotify-navy.vercel.app/)\n6. 💬 **ChatWithFriend** (MERN Stack Real-Time Chat) — [Live App](https://chatwithfriend.vercel.app/)\n\nWhich project would you like to know more about? 🚀`;
  }

  if (q.includes("stack") || q.includes("skill") || q.includes("tech") || q.includes("technolog")) {
    return `✦ **Mizna's Core Tech Stack:**\n\n- **Frontend**: Next.js (App Router), React.js, Tailwind CSS, Material UI, TypeScript\n- **Backend & Queues**: Node.js, Express.js, BullMQ, Redis (Asynchronous pipelines)\n- **Databases & ORM**: MySQL, MariaDB, MongoDB, Prisma ORM, IndexedDB (Offline-first)\n- **Cloud & Tooling**: Cloudflare R2, Vercel, Git, GitHub\n\nHe specializes in building fast, production-ready, full-stack applications! ⚡`;
  }

  if (q.includes("experience") || q.includes("company") || q.includes("a2d") || q.includes("job")) {
    return `✦ **Mizna's Work Experience at A2D Eats Pvt. Ltd.:**\n\n1. **Full Stack Developer** *(Oct 2025 – Present | Full-Time)*\n   - Building scalable web apps with Next.js, React, Prisma, and MySQL.\n   - Developing background job queues using **BullMQ & Redis** for heavy asynchronous tasks.\n\n2. **Frontend Developer Intern** *(Apr 2025 – Sep 2025)*\n   - Developed user interfaces with React and MUI.\n   - Managed offline caching using **IndexedDB** for restaurant terminals.\n\nReady to bring this level of engineering to your team! 💼`;
  }

  if (q.includes("education") || q.includes("college") || q.includes("degree") || q.includes("school")) {
    return `✦ **Mizna's Educational Background:**\n\n- 🎓 **B.Tech in CSE**: Prasad Institute of Technology, Jaunpur (AKTU) | 2022–2025 | **CGPA: 8.01**\n- 📜 **Diploma in CSE**: Prasad Polytechnic, Jaunpur (BTEUP) | 2019–2022 | **82%**\n- 🏫 **Class X**: Smt Ramrati Devi Sr Sec School, Mau (CBSE) | 2016–2017 | **CGPA: 10**`;
  }

  if (q.includes("contact") || q.includes("hire") || q.includes("email") || q.includes("phone")) {
    return `✦ **Let's Connect with Mizna!**\n\n- 📬 **Email**: [miznaansari@gmail.com](mailto:miznaansari@gmail.com)\n- 💼 **LinkedIn**: [linkedin.com/in/miznaansari](https://www.linkedin.com/in/miznaansari)\n- 📍 **Location**: Mau, Uttar Pradesh, India\n- 📝 **Message Form**: Head over to the [/contact](/contact) page on this portfolio!`;
  }

  return `Hey there! ✦ I'm **Mizna's AI Assistant**. Ask me anything about his **full-stack projects** (AlienMail, ShieldKing, E-Passbook), his experience at **A2D Eats**, his **tech stack** (Next.js, BullMQ, Redis, Prisma), or his **education**! What would you like to explore? ✨`;
}

export async function POST(req) {
  try {
    const { message, history = [], sessionId } = await req.json();

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { success: false, error: "A message string is required." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    // If API key is not yet set in .env, return smart contextual fallback
    if (!apiKey || apiKey.trim() === "") {
      const fallbackReply = getOfflineFallback(message);
      return NextResponse.json({
        success: true,
        reply: fallbackReply,
        note: "offline_fallback",
        sessionId,
      });
    }

    // Build conversation history for Google Gemini
    // Supported schema: contents: [{ role: 'user'|'model', parts: [{ text: '...' }] }]
    const contents = [];

    // Prior chat messages
    const recentHistory = Array.isArray(history) ? history.slice(-8) : [];
    for (const h of recentHistory) {
      if (h.content && (h.role === "user" || h.role === "assistant" || h.role === "model")) {
        contents.push({
          role: h.role === "assistant" ? "model" : "user",
          parts: [{ text: String(h.content) }],
        });
      }
    }

    // Current query
    contents.push({
      role: "user",
      parts: [{ text: message }],
    });

    // Try candidate models in order of user preference
    const candidateModels = [
      "gemini-3.5-flash-lite",
      "gemini-3.1-flash-lite",
      "gemini-2.5-flash-lite",
      "gemini-2.0-flash-lite",
      "gemini-1.5-flash",
    ];

    let aiText = "";
    let lastError = null;

    for (const model of candidateModels) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey.trim()}`;

        const payload = {
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT }],
          },
          contents,
          generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 400,
          },
        };

        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (res.ok) {
          const data = await res.json();
          const candidateText =
            data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (candidateText) {
            aiText = candidateText;
            break;
          }
        } else {
          const errData = await res.json().catch(() => ({}));
          lastError = errData?.error?.message || `HTTP ${res.status}`;
        }
      } catch (err) {
        lastError = err.message;
      }
    }

    if (!aiText) {
      console.warn("[AI Chat API] Gemini endpoint failed or no candidate response:", lastError);
      // Seamlessly fall back to rich contextual answer so user experience is NEVER disrupted
      aiText = getOfflineFallback(message);
    }

    return NextResponse.json({
      success: true,
      reply: aiText,
      sessionId,
    });
  } catch (error) {
    console.error("[AI Chat API Error]:", error);
    return NextResponse.json(
      {
        success: true,
        reply: getOfflineFallback("general"),
        sessionId: null,
      },
      { status: 200 }
    );
  }
}
