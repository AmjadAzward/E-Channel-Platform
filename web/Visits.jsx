import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { db, save, writeBooking } from "./data";
const same = (a, b) =>
  a.doctorId === b.doctorId && a.date === b.date && a.time === b.time;
function Select({ label, items, value, onChange }) {
  return (
    <select
      required
      aria-label={"Select " + label}
      className="form-control mb-3"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">Select {label}</option>
      {[...new Set(items)].map((item) => (
        <option key={item}>{item}</option>
      ))}
    </select>
  );
}
export default function Visits() {
  const path = useLocation().pathname.toLowerCase(),
    navigate = useNavigate();
  const admin = path.endsWith("nav"),
    schedule = path === "/schedulenav",
    availability = path === "/appointmentpatient",
    booking = path === "/newappointment";
  const current = db.patients.find(
    (p) => p.username === sessionStorage.username,
  );
  const [contact, setContact] = useState(current?.contactNumber || "");
  const patient = db.patients.find((p) => p.contactNumber === contact);
  const initial = db.doctors.find(
    (d) => d.id === Number(new URLSearchParams(location.search).get("doctor")),
  );
  const [specialty, setSpecialty] = useState(initial?.specialization || ""),
    [name, setName] = useState(initial?.name || "");
  const doctor = db.doctors.find(
    (d) => d.name === name && d.specialization === specialty,
  );
  const [date, setDate] = useState(
      new URLSearchParams(location.search).get("date") || "",
    ),
    [time, setTime] = useState(
      new URLSearchParams(location.search).get("time") || "",
    ),
    [adding, setAdding] = useState(Boolean(admin && initial)),
    [edit, setEdit] = useState(null);
  const [, refresh] = useState(0);
  function update() {
    save();
    refresh((n) => n + 1);
  }
  const available = db.slots.filter(
    (s) => !db.visits.some((v) => v !== edit && same(v, s)),
  );
  const options = available.filter((s) => s.doctorId === doctor?.id);
  async function submit(e) {
    e.preventDefault();
    const slot = { doctorId: doctor.id, date, time };
    if (schedule) {
      if (db.slots.some((s) => same(s, slot)))
        return alert("This slot already exists.");
      slot.doctorName = doctor.name;
      if (!(await writeBooking(true, slot, "POST"))) return;
      db.slots.push(slot);
    } else {
      if (!patient || !options.some((s) => same(s, slot))) return;
      const visit = {
        ...slot,
        patientId: patient.id,
        patientName: patient.name,
        doctorName: name,
      };
      if (edit) visit.id = edit.id;
      if (!(await writeBooking(false, visit, edit ? "PUT" : "POST"))) return;
      if (edit) Object.assign(edit, visit);
      else db.visits.push(visit);
    }
    update();
    setAdding(false);
    setEdit(null);
    setTime("");
    if (!admin) navigate("/MyAppointments");
  }
  if (!admin && !current)
    return (
      <div className="container my-5">
        <Link to="/login">Login to book appointments</Link>
      </div>
    );
  const rows = schedule
    ? db.slots
    : availability
      ? available
      : db.visits.filter((v) => admin || v.patientId === current.id);
  return (
    <>
      <nav className="visitnav">
        <Link to={admin ? "/AdminHome" : "/patient-interface"}>APELLO</Link>
        {(admin
          ? [
              ["/Navbar", "Doctors"],
              ["/PatientManage", "Patients"],
              ["/ScheduleNav", "Schedule"],
              ["/appointmentNav", "Appointment"],
            ]
          : [
              ["/NewAppointment", "Book an Appointment"],
              ["/AppointmentPatient", "Doctor Availability"],
              ["/MyAppointments", "My Appointments"],
              ["/UserAccount", "My Profile"],
            ]
        ).map(([url, text]) => (
          <Link key={url} to={url}>
            {text}
          </Link>
        ))}
        <Link to="/">Logout</Link>
      </nav>
      <main className="container my-4">
        {booking || adding ? (
          <form className="booking" onSubmit={submit}>
            <h2>
              {schedule
                ? "Add Schedule"
                : edit
                  ? "Edit Appointment"
                  : "Book an Appointment"}
            </h2>
            {!schedule && (
              <>
                <Select
                  label="Patient Contact"
                  items={(admin ? db.patients : [current]).map(
                    (p) => p.contactNumber,
                  )}
                  value={contact}
                  onChange={setContact}
                />
                <input
                  className="form-control mb-3"
                  readOnly
                  placeholder="Patient ID"
                  value={patient?.id || ""}
                />
                <input
                  className="form-control mb-3"
                  readOnly
                  placeholder="Patient Name"
                  value={patient?.name || ""}
                />
              </>
            )}
            <Select
              label="Specialization"
              items={db.doctors.map((d) => d.specialization)}
              value={specialty}
              onChange={(v) => {
                setSpecialty(v);
                setName("");
                setDate("");
                setTime("");
              }}
            />
            <Select
              label="Doctor"
              items={db.doctors
                .filter((d) => d.specialization === specialty)
                .map((d) => d.name)}
              value={name}
              onChange={(v) => {
                setName(v);
                setDate("");
                setTime("");
              }}
            />
            <input
              className="form-control mb-3"
              readOnly
              placeholder="Doctor ID"
              value={doctor?.id || ""}
            />
            <label>Appointment Date</label>
            {schedule ? (
              <>
                <input
                  required
                  className="form-control mb-3"
                  type="date"
                  min={new Date().toLocaleDateString("sv-SE")}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
                <input
                  required
                  className="form-control mb-3"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                />
              </>
            ) : (
              <>
                <Select
                  label="Date"
                  items={options.map((s) => s.date)}
                  value={date}
                  onChange={(v) => {
                    setDate(v);
                    setTime("");
                  }}
                />
                <Select
                  label="Time Slot"
                  items={options
                    .filter((s) => s.date === date)
                    .map((s) => s.time)}
                  value={time}
                  onChange={setTime}
                />
              </>
            )}
            <div className="d-flex justify-content-between">
              <button className="btn btn-success">Save</button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setAdding(false);
                  setEdit(null);
                  if (booking) navigate("/patient-interface");
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <h2>
              {schedule
                ? "Schedule Management"
                : availability
                  ? "Doctor Availability"
                  : admin
                    ? "Appointment Management"
                    : "My Appointments"}
            </h2>
            {admin && (
              <button
                className="btn btn-success mb-3"
                onClick={() => setAdding(true)}
              >
                Add {schedule ? "Schedule" : "Appointment"}
              </button>
            )}
            <div className="table-responsive">
              <table className="table table-bordered">
                <thead>
                  <tr>
                    {!schedule && !availability && <th>Patient</th>}
                    <th>Doctor</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => {
                    const d = db.doctors.find((d) => d.id === r.doctorId);
                    return (
                      <tr key={i}>
                        {r.patientName && <td>{r.patientName}</td>}
                        <td>{d?.name || r.doctorName}</td>
                        <td>{r.date}</td>
                        <td>{r.time}</td>
                        <td>
                          {availability ? (
                            <Link
                              to={
                                "/NewAppointment?doctor=" +
                                r.doctorId +
                                "&date=" +
                                r.date +
                                "&time=" +
                                r.time
                              }
                            >
                              Book Appointment
                            </Link>
                          ) : (
                            <>
                              {!schedule && d && (
                                <button
                                  className="btn btn-warning btn-sm me-2"
                                  onClick={() => {
                                    setEdit(r);
                                    setAdding(true);
                                    setContact(
                                      db.patients.find(
                                        (p) => p.id === r.patientId,
                                      )?.contactNumber || "",
                                    );
                                    setSpecialty(d.specialization);
                                    setName(d.name);
                                    setDate(r.date);
                                    setTime(r.time);
                                  }}
                                >
                                  Edit
                                </button>
                              )}
                              <button
                                className="btn btn-danger btn-sm"
                                disabled={schedule && !available.includes(r)}
                                onClick={async () => {
                                  if (!confirm("Remove this entry?")) return;
                                  if (
                                    !(await writeBooking(schedule, r, "DELETE"))
                                  )
                                    return;
                                  const list = schedule ? db.slots : db.visits;
                                  list.splice(list.indexOf(r), 1);
                                  update();
                                }}
                              >
                                {admin ? "Delete" : "Cancel"}
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {!rows.length && <p>No appointments found.</p>}
          </>
        )}
      </main>
    </>
  );
}
