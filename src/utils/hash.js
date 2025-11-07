const bcrypt = require('bcryptjs');
const hash = async (plain) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(plain, salt);
};
const compare = async (plain, hashed) => bcrypt.compare(plain, hashed);
module.exports = { hash, compare };
