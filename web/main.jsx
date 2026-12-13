import React from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./data";
import Home from "../E Channel Platform/LoginPage";
import Login from "../E Channel Platform/Login";
import Register from "../E Channel Platform/Register";
import Admin from "../E Channel Platform/AdminHome";
import Doctors from "../E Channel Platform/Navbar";
import Patients from "../E Channel Platform/PatientManage";
import Patient from "../E Channel Platform/patientInterface";
import Profile from "../E Channel Platform/UserAccount";
import Visits from "./Visits";
import "./layout.css";
function App() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
    if (pathname === "/") sessionStorage.removeItem("username");
  }, [pathname]);
  return (
    <>
      <Routes>
        {Object.entries({
          "/": Home,
          "/login": Login,
          "/Register": Register,
          "/AdminHome": Admin,
          "/Navbar": Doctors,
          "/PatientManage": Patients,
          "/patient-interface": Patient,
          "/UserAccount": sessionStorage.username ? Profile : Login,
          "/ScheduleNav": Visits,
          "/appointmentNav": Visits,
          "/AppointmentPatient": Visits,
          "/NewAppointment": Visits,
          "/MyAppointments": Visits,
          "/appointment": Visits,
          "*": Home,
        }).map(([path, Page]) => (
          <Route key={path} path={path} element={<Page key={pathname} />} />
        ))}
      </Routes>
      <footer>
        APELLO demo · Fictional data only · No real bookings ·{" "}
        <Link to="/login">Login</Link> as patient / patient123 or ADMIN /
        ADMIN123
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
