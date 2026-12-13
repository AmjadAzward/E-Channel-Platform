import { examples, seed } from "./fixtures.mjs";
import { request, load, persist } from "./local.mjs";
import axios from "axios";
export const db =
  (!LOCAL_SERVICES && JSON.parse(sessionStorage.getItem("apello"))) || examples;
export function save() {
  if (!LOCAL_SERVICES) sessionStorage.setItem("apello", JSON.stringify(db));
}
if (!LOCAL_SERVICES && !sessionStorage.apello) {
  db.doctors.forEach((d) => seed(db, d.id));
  save();
}
export async function initialize() {
  if (!LOCAL_SERVICES) return;
  await load(db);
}
export async function writeBooking(schedule, row, method) {
  if (!LOCAL_SERVICES) return true;
  try {
    const result = await persist(schedule, row, method);
    if (method === "POST") row.id = result.id;
    return true;
  } catch {
    alert("Unable to save this change. Check the local appointment service.");
    return false;
  }
}
async function digest(value) {
  return Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)),
    ),
  ).join("-");
}
const publicRecord = ({ hash, ...person }) => ({ ...person, password: "" });
async function respond(config) {
  const url = new URL(config.url),
    [, service, resource, action, user] = url.pathname
      .split("/")
      .map(decodeURIComponent);
  const q = { ...Object.fromEntries(url.searchParams), ...config.params };
  if (LOCAL_SERVICES) {
    if (action === "logins")
      return request(url.origin + url.pathname, "POST", q);
    if (config.method !== "get") {
      await request(
        url.href,
        config.method.toUpperCase(),
        config.data ? JSON.parse(config.data) : undefined,
      );
      await load(db);
      return true;
    }
  }
  if (resource === "id-by-contact")
    return db.patients.find((p) => p.contactNumber === action)?.id;
  const rows = db[resource];
  if (config.method !== "get") {
    const id = Number(action) || Math.max(0, ...rows.map((r) => r.id)) + 1;
    const index = rows.findIndex((r) => r.id === id);
    if (config.method === "delete") {
      rows.splice(index, 1);
      if (resource === "doctors")
        db.slots = db.slots.filter((s) => s.doctorId !== id);
    } else {
      const { password, confirmPassword, ...fields } = JSON.parse(config.data);
      const row = { ...rows[index], ...fields, id };
      if (password) row.hash = await digest(password);
      if (index < 0) {
        rows.push(row);
        if (resource === "doctors") seed(db, id);
      } else rows[index] = row;
    }
    save();
    return true;
  }
  if (action === "contacts")
    return rows.some((r) => r.contactNumber === q.contact);
  if (resource === "doctors") {
    const matches = rows.filter(
      (d) =>
        (!(q.spec || q.specialization) ||
          d.specialization === (q.spec || q.specialization)) &&
        (!(q.name || q.docname) || d.name === (q.name || q.docname)),
    );
    if (action === "specializations")
      return [...new Set(rows.map((d) => d.specialization))];
    if (action === "doctor-names" || q.spec) return matches.map((d) => d.name);
    return matches;
  }
  if (action === "logins") {
    const p = rows.find((p) => p.username === q.username);
    return p &&
      (p.hash
        ? p.hash === (await digest(q.password))
        : p.username === "patient" && q.password === "patient123")
      ? p.name
      : "";
  }
  if (action === "users")
    return publicRecord(rows.find((p) => p.username === user));
  if (action === "usernames")
    return rows.some((p) => p.username === (q.user || q.username));
  if (action === "email" || action === "emails")
    return rows.some((p) => p.email === q.email);
  if (action === "passwords") return false;
  return rows.map(publicRecord);
}
// Keep all original component requests inside this demo tab.
axios.defaults.adapter = async (config) => ({
  data: await respond(config),
  status: 200,
  statusText: "OK",
  headers: {},
  config,
});
