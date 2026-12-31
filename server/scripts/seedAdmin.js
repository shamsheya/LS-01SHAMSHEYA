// Creates the first Admin account. Public signup only creates Citizens and only
// an Admin can add Employees, so a fresh database needs this once.
// Reads ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE and ADMIN_PASSWORD from server/.env.
// Never modifies an existing account.
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const Citizen = require("../src/modules/auth/citizen.model");
const { hashPassword } = require("../src/modules/auth/password.service");
const ROLES = require("../src/shared/constants/roles");

const run = async () => {
  const { MONGO_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE, ADMIN_PASSWORD } = process.env;
  if (!MONGO_URI || !ADMIN_EMAIL || !ADMIN_PHONE || !ADMIN_PASSWORD) {
    throw new Error("Set MONGO_URI, ADMIN_EMAIL, ADMIN_PHONE and ADMIN_PASSWORD in server/.env first");
  }

  await mongoose.connect(MONGO_URI);
  const email = ADMIN_EMAIL.trim().toLowerCase();
  const phone = ADMIN_PHONE.trim();

  const existing = await Citizen.findOne({ $or: [{ email }, { phone }] });
  if (existing) {
    console.log(`An account with this email or phone already exists (role: ${existing.role}). Nothing changed.`);
    return;
  }

  await Citizen.create({
    fullName: ADMIN_NAME?.trim() || "Administrator",
    email,
    phone,
    passwordHash: await hashPassword(ADMIN_PASSWORD),
    emailVerified: true,
    role: ROLES.ADMIN,
  });
  console.log(`Admin account created: ${email}`);
};

run()
  .catch((error) => {
    console.error(`Could not create the admin account: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
