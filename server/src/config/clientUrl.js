// Browsers require an exact origin match, so drop stray text, spaces or a
// trailing slash from the configured value
const clientUrl = (process.env.CLIENT_URL || "").trim().split(/\s/)[0].replace(/\/+$/, "") || "*";

module.exports = clientUrl;
