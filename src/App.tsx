/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import About from "./pages/About";
import Campaigns from "./pages/Campaigns";
import CampaignDetail from "./pages/CampaignDetail";
import Donate from "./pages/Donate";
import Contact from "./pages/Contact";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Success from "./pages/Success";
import VerifyReceipt from "./pages/VerifyReceipt";
import DonationsList from "./pages/DonationsList";
import Volunteers from "./pages/Volunteers";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="campaigns" element={<Campaigns />} />
            <Route path="campaigns/:id" element={<CampaignDetail />} />
            <Route path="donate" element={<Donate />} />
            <Route path="donations" element={<DonationsList />} />
            <Route path="donors" element={<DonationsList />} />
            <Route path="donation-list" element={<DonationsList />} />
            <Route path="volunteers" element={<Volunteers />} />
            <Route path="volunteer" element={<Volunteers />} />
            <Route path="contact" element={<Contact />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="admin" element={<AdminDashboard />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="success" element={<Success />} />
            <Route path="donation-success" element={<Success />} />
            <Route path="receipt/:id" element={<Success />} />
            <Route path="verify-receipt" element={<VerifyReceipt />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

