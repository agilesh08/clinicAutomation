import { Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import DashboardLayout from "./layouts/DashboardLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Appointments from "./pages/Appointments";
import Slots from "./pages/Slots";
import Patients from "./pages/Patients";

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="appointments" element={<Appointments />} />
          <Route path="slots" element={<Slots />} />
          <Route path="patients" element={<Patients />} />
        </Route>
      </Routes>
      <Toaster position="top-right" />
    </>
  );
}
