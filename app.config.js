// app.json holds the whole configuration. Only the web build adds something: the sub path the site
// serves the game from, which scripts/buildWeb.mjs passes in. Native builds get app.json as it is.
module.exports = ({ config }) =>
  process.env.WEB_BASE_URL
    ? { ...config, experiments: { ...config.experiments, baseUrl: process.env.WEB_BASE_URL } }
    : config;
