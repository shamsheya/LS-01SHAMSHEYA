const crypto = require("crypto");
const Citizen = require("./citizen.model");
const Department = require("../department/department.model");
const { hashPassword } = require("./password.service");
const { generateAccessToken } = require("./token.service");
const ROLES = require("../../shared/constants/roles");
const { DEPARTMENTS, DEPARTMENTS_LIST } = require("../../shared/constants/departments");

// The website has no login page: everyone who opens an area shares its account.
// Set OPEN_ACCESS=false on the server to switch this off.
const SHARED_ACCOUNTS = {
  [ROLES.CITIZEN]: { email: "citizen@open-access.local", fullName: "Guest Citizen", phone: "0000000001" },
  [ROLES.EMPLOYEE]: {
    email: "employee@open-access.local",
    fullName: "Field Employee",
    phone: "0000000002",
    department: DEPARTMENTS.ROADS,
  },
  [ROLES.ADMIN]: { email: "admin@open-access.local", fullName: "Site Admin", phone: "0000000003" },
};

const findOrCreateAccount = async (role) => {
  const { email, ...details } = SHARED_ACCOUNTS[role];
  // Also reactivates the account, in case someone deactivated it from the admin area
  const existing = await Citizen.findOneAndUpdate({ email, role }, { active: true }, { returnDocument: "after" });
  if (existing) return existing;

  try {
    const passwordHash = await hashPassword(crypto.randomUUID());
    return await Citizen.create({ ...details, email, role, passwordHash });
  } catch (error) {
    // Two visitors arrived at the same moment: use the account the other one created
    const created = error.code === 11000 && (await Citizen.findOne({ email, role }));
    if (created) return created;
    throw error;
  }
};

// A new database has no departments, and complaints cannot be assigned without one
const ensureDepartments = async () => {
  if (await Department.estimatedDocumentCount()) return;
  await Department.bulkWrite(
    DEPARTMENTS_LIST.map((name) => ({
      updateOne: { filter: { name }, update: { $setOnInsert: { name } }, upsert: true },
    }))
  );
};

const enter = async (req, res) => {
  try {
    if (process.env.OPEN_ACCESS === "false") {
      return res.status(403).json({ success: false, message: "Open access is switched off" });
    }

    const role = req.body?.role;
    if (!Object.values(ROLES).includes(role)) {
      return res.status(400).json({ success: false, message: "Unknown role" });
    }

    const account = await findOrCreateAccount(role);
    if (role === ROLES.ADMIN) {
      // Complaints can only be assigned once a department and an employee exist
      await ensureDepartments();
      await findOrCreateAccount(ROLES.EMPLOYEE);
    }

    return res.status(200).json({ success: true, token: generateAccessToken(account._id) });
  } catch (error) {
    console.error("Open access failed:", error.message);
    return res.status(500).json({ success: false, message: "Something went wrong. Please try again." });
  }
};

module.exports = { enter };
