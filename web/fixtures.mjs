export const examples = {
  doctors: [
    "Cardiologist",
    "Dermatologist",
    "Neurologist",
    "Pediatrician",
    "Orthopedic",
    "General Physician",
  ].map((specialization, i) => ({
    id: i + 1,
    name: [
      "Dr. Maya Perera",
      "Dr. Ravi Fernando",
      "Dr. Sara Silva",
      "Dr. Arun Kumar",
      "Dr. Sam Ali",
      "Dr. Anu De Silva",
    ][i],
    specialization,
    contactNumber: "000000000" + i,
  })),
  patients: [
    {
      id: 1,
      name: "Alex Silva",
      username: "patient",
      age: 30,
      gender: "Male",
      email: "alex@example.com",
      contactNumber: "0000000010",
    },
  ],
  visits: [],
  slots: [],
};
export function seed(db, id) {
  for (let i = 1; i <= 7; i++) {
    const day = new Date();
    day.setDate(day.getDate() + i);
    for (const time of ["09:00", "11:30", "14:00"])
      db.slots.push({
        doctorId: id,
        date: day.toLocaleDateString("sv-SE"),
        time,
      });
  }
}
