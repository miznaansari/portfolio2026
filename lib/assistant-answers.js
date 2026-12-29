import { education, experience, profile, projects, skills } from "./portfolio-data";

// Answers used when the AI service has no key or cannot be reached. They are built
// from the portfolio data, so they never disagree with the rest of the site.

const ALIASES = {
  monthlymoney: ["monthly money", "e-passbook", "epassbook", "passbook"],
  shieldking: ["shield king"],
  alienmail: ["alien mail"],
  chatwithfriend: ["chat with friend"],
};

const list = (items) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

const liveLink = (project) => `[Open ${new URL(project.liveUrl).host}](${project.liveUrl})`;

const aboutProject = (project) =>
  `**${project.title}**: ${project.subtitle}, ${project.date}.\n\n${project.description}\n\n${liveLink(project)}`;

const projectStack = (project) =>
  `**${project.title}** is built with ${list(project.stack)}.\n\n${project.description}\n\n${liveLink(project)}`;

const contact = () =>
  `Email is the quickest way to reach Mizna: [${profile.email}](mailto:${profile.email}).\n\n- [LinkedIn](${profile.linkedin})\n- [Contact form](/contact) on this site\n- Based in ${profile.location}, India`;

const studies = () =>
  education.map((e) => `- **${e.degree}**, ${e.period}\n${e.institution}. ${e.unit} ${e.score}${e.suffix}.`).join("\n");

const stack = () =>
  `Mizna works across the full stack:\n\n${skills
    .map(({ group, items }) => `- **${group}**: ${list(items.map((i) => i.name))}`)
    .join("\n")}`;

const work = () =>
  [...experience]
    .reverse()
    .map((job) => `**${job.role}** at ${job.company}, ${job.period}\n${job.points.map((p) => `- ${p}`).join("\n")}`)
    .join("\n\n");

const allProjects = () =>
  `Six live projects:\n\n${projects.map((p) => `- **${p.title}**: ${p.subtitle}`).join("\n")}`;

const welcome = () =>
  `I can tell you about Mizna's projects, stack, work at A2D Eats, education, or how to get in touch.\n\nTry one of the questions below, or name a project such as **AlienMail** or **ShieldKing**.`;

// First match wins, so the more specific topics come first.
const TOPICS = [
  [/hire|contact|email|phone|reach|available|linkedin/, contact],
  [/educat|colleg|degree|school|stud(y|ied)|b\.?tech|diploma|cgpa/, studies],
  [/stack|skill|tech|framework|language|database|tools?\b/, stack],
  [/experience|company|a2d|job|work|intern|career/, work],
  [/project|buil[dt]|made|portfolio|apps?\b/, allProjects],
];

export function localAnswer(query) {
  const q = String(query ?? "").toLowerCase();

  const named = projects.filter((p) => [p.id, p.title.toLowerCase(), ...(ALIASES[p.id] ?? [])].some((name) => q.includes(name)));
  if (named.length) {
    const answer = /stack|tech|buil[dt] with|made with|framework|database/.test(q) ? projectStack : aboutProject;
    return named.slice(0, 3).map(answer).join("\n\n");
  }

  const topic = TOPICS.find(([pattern]) => pattern.test(q));
  return topic ? topic[1]() : welcome();
}
