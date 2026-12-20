import { randomBytes, createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient, ObjectId } from "mongodb";
import { bloodGroups } from "../../server/src/constants/bloodGroups.js";
import { districts, getUpazilas } from "../../server/src/modules/locations/locations.js";
import { donationInput } from "../../server/src/modules/donations/validation.js";
import { initializeIndexes } from "../../server/src/config/indexes.js";

const { values: args } = parseArgs({ options: {
  apply: { type: "boolean" }, cleanup: { type: "boolean" }, "dry-run": { type: "boolean" },
  credentials: { type: "string" },
} });
const seed = "lifeflow-evaluation-v1";
const uri = process.env.LIFEFLOW_DEMO_MONGODB_URI;
const databaseName = process.env.LIFEFLOW_DEMO_DB ?? "lifeflow_demo";
const local = /^mongodb:\/\/(?:127\.0\.0\.1|localhost)(?::\d{1,5})?\/?$/;
const mode = args.apply ? "apply" : args.cleanup ? "cleanup" : "dry-run";
const tag = { demo: true, demoSeed: seed };
const workspace = fileURLToPath(new URL("../..", import.meta.url));

const firstNames = ["Arif", "Nusrat", "Tanvir", "Farhana", "Mehedi", "Sadia", "Imran", "Tasnim"];
const lastNames = ["Rahman", "Jahan", "Hasan", "Akter", "Chowdhury", "Karim", "Sultana", "Ahmed"];
const locations = [
  ["Dhaka", "Dhaka Medical College Hospital"],
  ["Chattogram", "Chattogram Medical College Hospital"],
  ["Sylhet", "Sylhet MAG Osmani Medical College Hospital"],
  ["Rajshahi", "Rajshahi Medical College Hospital"],
  ["Khulna", "Khulna Medical College Hospital"],
  ["Barishal", "Sher-e-Bangla Medical College Hospital"],
  ["Rangpur", "Rangpur Medical College Hospital"],
  ["Mymensingh", "Mymensingh Medical College Hospital"],
].map(([name, hospital]) => {
  const district = districts.find((entry) => entry.name === name);
  if (!district) throw new Error("Demo district is missing from the location dataset.");
  return { district: district.id, upazila: getUpazilas(district.id)[0].id, hospital };
});
const roles = ["admin", "volunteer", "donor"];
const users = Array.from({ length: 30 }, (_, index) => {
  const primary = index < roles.length;
  const role = roles[index] ?? (index < 6 ? "volunteer" : "donor");
  const suffix = primary ? role : "sample-" + String(index).padStart(2, "0");
  const name = primary ? "LifeFlow Demo " + role[0].toUpperCase() + role.slice(1)
    : firstNames[index % 8] + " " + lastNames[Math.floor(index / 8)];
  const { district, upazila } = locations[index % locations.length];
  return {
    name, email: suffix + "@lifeflow.example", role, primary, district, upazila,
    bloodGroup: bloodGroups[(index + Math.floor(index / 8)) % bloodGroups.length],
  };
});
const demoApplications = [
  ["sample-07", "pending"], ["sample-08", "pending"], ["sample-09", "pending"],
  ["sample-03", "approved"], ["sample-04", "approved"], ["sample-10", "rejected"],
];
const donors = users.filter(({ role }) => role === "donor");
const statuses = [
  "pending", "inprogress", "done", "canceled", "pending", "done",
  ...Array(18).fill("pending"), ...Array(7).fill("inprogress"),
  ...Array(7).fill("done"), ...Array(2).fill("canceled"),
];
const idFor = (index) => new ObjectId(createHash("sha256").update(seed + ":" + index).digest("hex").slice(0, 24));
const applicationId = (label) => new ObjectId(createHash("sha256")
  .update(seed + ":volunteer:" + label).digest("hex").slice(0, 24));
const dateAt = (date, days) => new Date(date.getTime() + days * 86_400_000);
const dhakaDate = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Dhaka" });
const messages = [
  "Sample request for blood before a scheduled surgical procedure.",
  "Sample request for support during anemia treatment.",
  "Sample request for blood support during a planned medical procedure.",
  "Sample request for regular transfusion care.",
];

function makeRequests(ids) {
  const now = new Date();
  return statuses.map((status, index) => {
    const owner = index < 6 ? 0 : 1 + (index - 6) % (donors.length - 1);
    const assigned = (owner + 1 + index % 12) % donors.length;
    const location = locations[index % locations.length];
    const donationDay = status === "pending" ? 2 + index % 24 : status === "inprogress" ? index % 3 : -2 - index % 23;
    const input = donationInput.parse({
      recipientName: firstNames[(index + 3) % 8] + " " + lastNames[(index + 16) % 8],
      bloodGroup: bloodGroups[index % bloodGroups.length],
      recipientDistrict: location.district, recipientUpazila: location.upazila,
      hospitalName: location.hospital, fullAddress: "Sample reception desk, illustration only",
      donationDate: dhakaDate.format(dateAt(now, donationDay)), donationTime: ["09:30", "11:15", "15:00"][index % 3],
      requestMessage: messages[index % messages.length] + " Fictional scenario. Do not contact the hospital.",
    });
    const createdAt = dateAt(now, Math.min(donationDay, 0) - (status === "pending" ? index % 7 : 1 + index % 12));
    return {
      _id: idFor(index), ...input, ...tag, status, createdAt, updatedAt: createdAt,
      requesterId: ids.get(donors[owner].email),
      donorId: ["inprogress", "done"].includes(status) ? ids.get(donors[assigned].email) : null,
    };
  });
}

async function saveCredentials(path, current) {
  try {
    const stored = JSON.parse(await readFile(path, "utf8"));
    if (stored.seed !== seed || stored.database !== databaseName) throw new Error("Credential file belongs to a different demo.");
    return stored.passwords;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  if (current.some(({ email }) => users.some((user) => user.primary && user.email === email))) {
    throw new Error("Existing primary demo credentials are required. No passwords were reset.");
  }
  const passwords = Object.fromEntries(users.filter(({ primary }) => primary)
    .map(({ email }) => [email, randomBytes(30).toString("base64url")]));
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify({ seed, database: databaseName, passwords }, null, 2), { flag: "wx", mode: 0o600 });
  return passwords;
}

async function run() {
  if (!local.test(uri ?? "") || !/^lifeflow_demo(?:_[a-z0-9]+)*$/.test(databaseName)) {
    throw new Error("Use an explicit loopback MongoDB URI and a lifeflow_demo database. Remote databases are excluded.");
  }
  if ((args.apply && args.cleanup) || (args["dry-run"] && mode !== "dry-run")) throw new Error("Select one seed mode.");
  if (args.apply && !args.credentials) throw new Error("Specify a private absolute credential file with --credentials.");
  if (args.credentials) {
    const outside = relative(workspace, args.credentials);
    if (!isAbsolute(args.credentials) || (!outside.startsWith(".." + sep) && !isAbsolute(outside))) {
      throw new Error("Specify an absolute credential file path outside the project workspace.");
    }
  }
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  try {
    const db = client.db(databaseName);
    const userCollection = db.collection("user");
    const requests = db.collection("donationRequests");
    const applications = db.collection("volunteerApplications");
    const userData = await userCollection.find({ email: { $in: users.map(({ email }) => email) } },
      { projection: { email: 1, demo: 1, demoSeed: 1 } }).toArray();
    if (userData.some(({ demo, demoSeed }) => demo !== true || demoSeed !== seed)) {
      throw new Error("A planned email belongs to an unrelated user. No changes were made.");
    }
    const requestData = await requests.find({ _id: { $in: statuses.map((_, index) => idFor(index)) } },
      { projection: { demo: 1, demoSeed: 1 } }).toArray();
    if (requestData.some(({ demo, demoSeed }) => demo !== true || demoSeed !== seed)) {
      throw new Error("A reserved request ID belongs to unrelated data. No changes were made.");
    }
    const applicationRows = await applications.find({ _id: { $in: demoApplications.map(([label]) => applicationId(label)) } }).toArray();
    if (applicationRows.some(({ demo, demoSeed }) => demo !== true || demoSeed !== seed)) {
      throw new Error("A reserved application ID belongs to unrelated data. No changes were made.");
    }
    if (mode === "dry-run") {
      const fixtures = makeRequests(new Map());
      console.log(JSON.stringify({ mode, database: databaseName, users: users.length, requests: fixtures.length,
        applications: demoApplications.length, existingApplications: applicationRows.length,
        existingUsers: userData.length, existingRequests: requestData.length }));
      return;
    }
    if (mode === "cleanup") {
      const ids = userData.map(({ _id }) => _id);
      const references = { $or: [{ requesterId: { $in: ids } }, { donorId: { $in: ids } }] };
      if (await requests.findOne({ ...references, demo: { $ne: true } }) ||
          await applications.findOne({ demo: { $ne: true }, $or: [{ userId: { $in: ids } }, { reviewedBy: { $in: ids } }] }) ||
          await db.collection("fundings").findOne({ userId: { $in: ids } })) {
        throw new Error("Demo users have external request or funding references. No records were removed.");
      }
      const deleted = await requests.deleteMany({ $or: [tag, { demo: true, requesterId: { $in: ids } }] });
      const deletedApplications = await applications.deleteMany({ $or: [tag, { demo: true, userId: { $in: ids } }] });
      await db.collection("session").deleteMany({ userId: { $in: ids } });
      await db.collection("account").deleteMany({ userId: { $in: ids } });
      const removed = await userCollection.deleteMany({ ...tag, _id: { $in: ids } });
      console.log(JSON.stringify({ mode, users: removed.deletedCount, requests: deleted.deletedCount, applications: deletedApplications.deletedCount }));
      return;
    }

    const passwords = await saveCredentials(args.credentials, userData);
    const fixtures = new Map(users.map((user) => [user.email, user]));
    const auth = betterAuth({
      baseURL: "http://localhost:3000", secret: randomBytes(48).toString("base64url"),
      database: mongodbAdapter(db, { client, transaction: false }),
      emailAndPassword: { enabled: true, autoSignIn: false },
      logger: { disabled: true },
      user: { additionalFields: Object.fromEntries([
        ["demo", "boolean"], ["demoSeed", "string"], ["role", "string"], ["status", "string"],
        ["district", "string"], ["upazila", "string"], ["bloodGroup", "string"], ["donorSearchVisible", "boolean"],
      ].map(([field, type]) => [field, { type, required: false, input: false }])) },
      databaseHooks: { user: { create: { before: async (user) => {
        const fixture = fixtures.get(user.email);
        if (!fixture) return false;
        const { role, district, upazila, bloodGroup } = fixture;
        return { data: { ...user, ...tag, role, district, upazila, bloodGroup, status: "active", donorSearchVisible: role === "donor" } };
      } } } },
    });
    await initializeIndexes(db);
    await userCollection.createIndex({ email: 1 }, { unique: true, name: "user_email_uidx" });
    const ids = new Map(userData.map(({ _id, email }) => [email, _id]));
    for (const fixture of users) {
      if (!ids.has(fixture.email)) {
        const password = passwords[fixture.email] ?? randomBytes(30).toString("base64url");
        const result = await auth.api.signUpEmail({ body: { name: fixture.name, email: fixture.email, password } });
        ids.set(fixture.email, new ObjectId(result.user.id));
      }
    }
    const fixturesToInsert = makeRequests(ids);
    await requests.bulkWrite(fixturesToInsert.map(({ _id, ...fields }) => ({
      updateOne: { filter: { _id, ...tag }, update: { $setOnInsert: fields }, upsert: true },
    })));
    const now = new Date();
    const reviewer = ids.get("admin@lifeflow.example");
    const existingIds = new Set(applicationRows.map(({ _id }) => _id.toHexString()));
    for (const [index, [label, status]] of demoApplications.entries()) {
      const _id = applicationId(label);
      if (existingIds.has(_id.toHexString())) continue;
      const userId = ids.get(label + "@lifeflow.example");
      const role = status === "approved" ? "volunteer" : "donor";
      if (!await userCollection.findOne({ _id: userId, ...tag, role, status: "active" })) {
        throw new Error("A planned demo application conflicts with the existing user's role or status.");
      }
      const reviewedAt = status === "pending" ? null : dateAt(now, -2);
      const createdAt = dateAt(now, -5 + index % 3);
      await applications.updateOne({ _id, ...tag }, { $setOnInsert: {
        userId, motivation: "Sample application to support community outreach and coordinate blood donation requests.",
        experience: index % 2 ? "Helped organize a fictional campus donation drive." : "",
        availability: ["weekdays", "weekends", "flexible"][index % 3], acceptedResponsibilities: true,
        status, createdAt, updatedAt: reviewedAt ?? createdAt, reviewedAt,
        reviewedBy: reviewedAt ? reviewer : null, reviewSource: reviewedAt ? "application-review" : null,
        rejectionReason: status === "rejected" ? "This sample application needs more detail about availability." : null,
      } }, { upsert: true });
    }
    console.log(JSON.stringify({ mode, database: databaseName, users: ids.size, applications: demoApplications.length,
      requests: fixturesToInsert.length, owners: new Set(fixturesToInsert.map(({ requesterId }) => requesterId.toHexString())).size }));
  } finally {
    await client.close();
  }
}


try {
  await run();
} catch (error) {
  const safe = /^(?:Use |Select |Specify |A planned |A reserved |Existing primary |Credential file |Demo users )/.test(error.message);
  console.error(safe ? error.message : "Demo seed could not finish (" + [error.name, error.code].filter(Boolean).join(" ") + ").");
  process.exitCode = 1;
}
