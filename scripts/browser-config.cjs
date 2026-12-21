// Vendor configuration belongs to the server, not the browser measurement kit.
module.exports = function browserConfig(source) {
  const { analyticsTags, ...publicConfig } = JSON.parse(source);
  return `export default ${JSON.stringify(publicConfig)};`;
};
