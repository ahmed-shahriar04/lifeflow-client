import { createHash } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { MongoClient, ObjectId } from "mongodb";
import { districts, getUpazilas } from "../../server/src/modules/locations/locations.js";
import { bloodGroups, isAvatarUrl } from "../src/lib/auth-input.js";

const { MONGODB_URI, MONGODB_DB_NAME, STAFF_ROLE, STAFF_EMAIL, STAFF_PASSWORD } = process.env;
const email = STAFF_EMAIL?.trim().toLowerCase();

async function provision() {
  if (!MONGODB_URI || !MONGODB_DB_NAME || !["admin", "volunteer"].includes(STAFF_ROLE)
    || !email || !STAFF_PASSWORD || STAFF_PASSWORD.length < 16 || STAFF_PASSWORD.length > 128) {
    throw new Error("Configure the database, staff identity, and a password between 16 and 128 characters.");
  }

  const client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  try {
    const db = client.db(MONGODB_DB_NAME);
    const users = db.collection("user");
    const accounts = db.collection("account");
    const user = await users.findOne({ email, role: STAFF_ROLE, status: "active" });
    if (!user) throw new Error("No active account with that staff role was found.");
    if (!bloodGroups.includes(user.bloodGroup) || !(user.demo === true || isAvatarUrl(user.image, true))) {
      throw new Error("Complete the stored blood group and photo before provisioning this account.");
    }
    const district = districts.find(({ id, name }) => id === user.district || (user.demo === true && name === user.district));
    const upazila = district && getUpazilas(district.id).find(({ id, name }) =>
      id === user.upazila || (user.demo === true && name === user.upazila));
    if (!upazila) throw new Error("The stored staff location is incomplete.");

    const stamp = new Date();
    if (district.id !== user.district || upazila.id !== user.upazila) {
      const update = await users.updateOne(
        { _id: user._id, role: STAFF_ROLE, status: "active", district: user.district, upazila: user.upazila },
        { $set: { district: district.id, upazila: upazila.id, updatedAt: stamp } },
      );
      if (!update.matchedCount) throw new Error("The staff profile changed. Review it before retrying.");
    }

    if (await accounts.findOne({ userId: user._id, providerId: "credential" }, { projection: { _id: 1 } })) {
      return "An existing credential was preserved.";
    }
    const accountId = user._id.toHexString();
    const key = createHash("sha256").update("lifeflow:staff-credential:" + accountId).digest("hex").slice(0, 24);
    const result = await accounts.updateOne({ _id: new ObjectId(key) }, {
      $setOnInsert: {
        userId: user._id, accountId, providerId: "credential",
        password: await hashPassword(STAFF_PASSWORD), createdAt: stamp, updatedAt: stamp,
      },
    }, { upsert: true });
    if (!result.upsertedCount) throw new Error("A credential was provisioned concurrently. Review it before retrying.");
    return "Added the existing staff account’s Better Auth credential.";
  } finally {
    await client.close();
  }
}

try {
  console.log(await provision());
} catch (error) {
  console.error(error.name === "Error" ? error.message : "Staff provisioning failed.");
  process.exitCode = 1;
}
