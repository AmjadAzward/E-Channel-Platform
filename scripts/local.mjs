import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { setTimeout as pause } from "node:timers/promises";
import { examples, seed } from "../web/fixtures.mjs";
import { load, request, persist } from "../web/local.mjs";
const db = {};
const services = [
  "http://localhost:8083/doc-details/doctors",
  "http://localhost:8084/patient-details/patients",
  "http://localhost:8085/appointment-details/schedules",
];
for (let attempt = 0; ; attempt++) {
  if (process.argv[2]) process.kill(Number(process.argv[2]), 0);
  try {
    await load(db);
    break;
  } catch (err) {
    if (attempt >= 900) throw err;
    if (attempt % 30 === 0)
      console.log("Waiting for Spring Boot. Logs are in .local/");
    await pause(1000);
  }
}
if (!db.patients.length)
  await request(services[1], "POST", {
    ...examples.patients[0],
    id: 0,
    password: "patient123",
  });
if (!db.doctors.length) {
  for (const doc of examples.doctors)
    await request(services[0], "POST", { ...doc, id: null });
  await load(db);
}
if (!db.slots.length) {
  for (const doc of db.doctors) {
    seed(examples, doc.id);
    for (const slot of examples.slots.filter((s) => s.doctorId === doc.id))
      await persist(true, { ...slot, doctorName: doc.name }, "POST");
  }
}
const mime = {
  "app.css": "text/css",
  "app.js": "text/javascript",
  "icon.svg": "image/svg+xml",
};
createServer((req, res) => {
  const name = req.url.split("?")[0].slice(1);
  const file = Object.hasOwn(mime, name) ? name : "index.html";
  res.setHeader("Content-Type", mime[file] || "text/html");
  res.end(readFileSync(".local/site/" + file));
}).listen(3000, "127.0.0.1", () =>
  console.log("APELLO running at http://localhost:3000"),
);
