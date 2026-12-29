// Database rows as plain data for client components: dates become ISO strings.
export const plain = (value) => JSON.parse(JSON.stringify(value));
