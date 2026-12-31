// On Render, download the temporary database program during the build, so the
// server does not have to do it at startup (see src/config/db.js).
// Never fails the build: the server can still download it later.
if (process.env.RENDER) {
  const { MongoBinary } = require("mongodb-memory-server-core");
  MongoBinary.getPath()
    .then((file) => console.log(`Temporary database ready: ${file}`))
    .catch((error) => console.warn(`Temporary database not downloaded: ${error.message}`));
}
