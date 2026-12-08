import React from "react";
import "./App.css";
import { Route, Routes } from "react-router-dom";
import BuscadorDeTurnos from "./features/BuscadorDeTurnos/BuscadorDeTurnos.jsx";
import GestionDisponibilidad from "./features/GestionDisponibilidad/GestionDisponibilidad.jsx";
import GestionServicios from "./features/GestionServicios/GestionServicios.jsx";
import HistorialDeTurnos from "./features/HistorialDeTurnos/HistorialDeTurnos.jsx";
import VerTurnosReservados from "./features/VerTurnosReservados/VerTurnosReservados.jsx";
import Home from "./features/Home/Home.jsx";
import Layout from "./features/Layout/Layout.jsx";
import Login from "./features/Login/Login.jsx";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute.jsx";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Home />} />
        <Route
          path="/buscar-turnos"
          element={
            <ProtectedRoute allowedRoles={["PACIENTE"]}>
              <BuscadorDeTurnos />
            </ProtectedRoute>
          }
        />
        <Route
          path="/gestionar-disponibilidad"
          element={
            <ProtectedRoute allowedRoles={["MEDICO"]}>
              <GestionDisponibilidad />
            </ProtectedRoute>
          }
        />
        <Route
          path="/gestionar-servicios"
          element={
            <ProtectedRoute allowedRoles={["MEDICO"]}>
              <GestionServicios />
            </ProtectedRoute>
          }
        />
        <Route path="/historial-de-turnos" element={<HistorialDeTurnos />} />
        <Route path="/turnos-reservados" element={<VerTurnosReservados />} />
      </Route>
    </Routes>
  );
}

export default App;
