require("dotenv").config();
require("./db");

const Message = require("./models/Message");

(async () => {
  const result = await Message.deleteMany({});
  console.log("Deleted messages:", result.deletedCount);
  process.exit(0);
})();
