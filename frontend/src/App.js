import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HomePage } from "@/pages/Home";
import { WayfinderPage } from "@/pages/Wayfinder";
import { AdminPage } from "@/pages/Admin";
import { RoomDetailPage } from "@/pages/RoomDetail";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/wayfinder" element={<WayfinderPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/rooms/:id" element={<RoomDetailPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
