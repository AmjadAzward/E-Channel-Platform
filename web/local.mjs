// Only the local build talks to the loopback-bound Java services.
const doctors = "http://localhost:8083/doc-details/doctors";
const patients = "http://localhost:8084/patient-details/patients";
const appointments = "http://localhost:8085/appointment-details";
export async function request(url, method = "GET", data) {
  const response = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
  });
  if (!response.ok)
    throw new Error("Local service returned " + response.status);
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
export async function load(db) {
  const [docs, people, visits, slots] = await Promise.all(
    [
      doctors,
      patients,
      appointments + "/appointments",
      appointments + "/schedules",
    ].map((url) => request(url)),
  );
  Object.assign(db, {
    doctors: docs,
    patients: people.map((p) => ({ ...p, password: "" })),
    visits,
    slots: slots.map((s) => ({
      id: s.id,
      date: s.appointmentDate,
      doctorId: s.doctorId,
      time: s.startTime.slice(0, 5),
    })),
  });
}
export async function persist(schedule, row, method) {
  const path = schedule ? "/schedules" : "/appointments";
  const suffix = method === "POST" ? (schedule ? "/save" : "") : "/" + row.id;
  const body = schedule
    ? {
        doctorId: row.doctorId,
        doctorName: row.doctorName,
        appointmentDate: row.date,
        startTime: row.time,
        endTime: new Date(
          Date.parse("2000-01-01T" + row.time + ":00Z") + 1800000,
        )
          .toISOString()
          .slice(11, 16),
        status: "Not Booked",
      }
    : row;

  return request(
    appointments + path + suffix,
    method,
    method === "DELETE" ? undefined : body,
  );
}
