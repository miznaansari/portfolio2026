// Rules for the project and experience forms. The browser uses them to point at mistakes,
// the server uses the same ones before saving.

const text = (label, { required = false, max = 200, empty = null } = {}) => (value) => {
  const clean = String(value ?? "").trim();
  if (!clean && required) throw new Error(`${label} is needed`);
  if (clean.length > max) throw new Error(`${label} can have ${max} characters at most, this has ${clean.length}`);
  return clean || empty;
};

// Only web links: these end up in href on the public site.
const link = (label, { required = false } = {}) => (value) => {
  const clean = String(value ?? "").trim();
  if (!clean) {
    if (required) throw new Error(`${label} is needed`);
    return null;
  }
  let url;
  try {
    url = new URL(clean);
  } catch {
    throw new Error(`${label} should be a full link, like https://example.com`);
  }
  if (!/^https?:$/.test(url.protocol)) throw new Error(`${label} should start with https://`);
  return clean;
};

const list = (label, { required = false, max = 16, length = 40 } = {}) => (value) => {
  const items = [...new Set((Array.isArray(value) ? value : []).map((item) => String(item).trim()).filter(Boolean))];
  if (!items.length && required) throw new Error(`Add at least one ${label}`);
  if (items.length > max) throw new Error(`${max} at most, this has ${items.length}`);
  const long = items.find((item) => item.length > length);
  if (long) throw new Error(`"${long.slice(0, 24)}…" is too long, keep each under ${length} characters`);
  return items;
};

const flag = (value) => value === true;

// "2026-06" to the first of that month. Months are all the site ever shows.
const month = (label, { required = false } = {}) => (value) => {
  if (!value) {
    if (required) throw new Error(`Pick the ${label}`);
    return null;
  }
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) throw new Error(`Pick both month and year for the ${label}`);
  return new Date(`${value}-01T00:00:00Z`);
};

const slug = (value) => {
  const clean = String(value ?? "").trim();
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(clean) || clean.length > 80) {
    throw new Error("Use small letters, numbers and single dashes, like my-project");
  }
  return clean;
};

const PROJECT = {
  title: text("Name", { required: true, max: 60 }),
  slug,
  shortDesc: text("One-line summary", { max: 100 }),
  description: text("Description", { required: true, max: 900 }),
  category: text("Category", { required: true, max: 60 }),
  techStack: list("technology", { required: true }),
  liveUrl: link("Live link"),
  githubUrl: link("Code link"),
  thumbnail: text("Image", { max: 500, empty: "" }),
  completedAt: month("month it was finished"),
  organization: text("Built for", { max: 80 }),
  isFeatured: flag,
  isPublished: flag,
};

// A home page chapter fills one screen, so its text has less room. `limits` comes with the
// project. The page finds its own projects by slug, so that and the art never change here.
function homeProject(limits) {
  const { slug: _slug, thumbnail: _thumbnail, isFeatured: _isFeatured, ...rules } = PROJECT;
  return {
    ...rules,
    title: text("Name", { required: true, max: limits.title }),
    shortDesc: text("One-line summary", { required: true, max: limits.shortDesc }),
    description: text("Description", { required: true, max: limits.description }),
    liveUrl: link("Live link", { required: true }),
  };
}

const JOB = {
  role: text("Role", { required: true, max: 60 }),
  company: text("Company", { required: true, max: 80 }),
  employmentType: text("Type", { max: 40 }),
  startDate: month("month you started", { required: true }),
  endDate: month("month it ended"),
  isCurrent: flag,
  points: list("line about the work", { required: true, max: 10, length: 300 }),
  techStack: list("technology"),
  isPublished: flag,
};

function read(rules, body, partial) {
  const data = {};
  const errors = {};
  for (const [name, rule] of Object.entries(rules)) {
    if (partial && !(name in body)) continue;
    try {
      data[name] = rule(body[name]);
    } catch (error) {
      errors[name] = error.message;
    }
  }
  return { data, errors, ok: Object.keys(errors).length === 0 };
}

export function readProject(body, { limits = null, partial = false } = {}) {
  return read(limits ? homeProject(limits) : PROJECT, body ?? {}, partial);
}

export function readJob(body, { partial = false } = {}) {
  const result = read(JOB, body ?? {}, partial);
  const { data, errors } = result;
  if (data.isCurrent) data.endDate = null;
  else if ("endDate" in data && !data.endDate) errors.endDate = "Pick the month it ended, or say you still work here";
  else if (data.endDate && data.startDate && data.endDate < data.startDate) errors.endDate = "This is before the start month";
  return { ...result, ok: Object.keys(errors).length === 0 };
}

export const makeSlug = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
