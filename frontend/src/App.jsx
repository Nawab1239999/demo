import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./Pages/Home";
import Login from "./Component/Login";
import HomePage from "./Pages/UserhomePage";
import DashboardLayout from "./Component/DashboardLayout";
import MaterialManage from "./Pages/MaterialManage";
import SearchPage from "./Pages/SearchPage";
import ChannelPage from "./Pages/ChannelPage";
import PageFound from "./Pages/PageFound";
import ProtectedRoute from "./Component/ProtectedRoute";
import AdminLogin from "./Component/Admin/AdminLogin";
import ProtectedRouteAdmin from "./Component/Admin/ProtectedRouteAdmin";
import ChatPage from "./Pages/Chats";
import Dashboard from "./Component/Admin/DashboardLayout";
import AIWidget from "./Component/AIWidget";

const App = () => {

  return (
    <BrowserRouter>
      <AIWidget />
      <Routes>
        {/* Public */}

        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/adminlogin" element={<AdminLogin />} />
        
        <Route element={<ProtectedRouteAdmin />}>
          <Route path="/admin" element={<Dashboard />} />
        </Route>

        {/* Protected */}
        <Route element={<ProtectedRoute />}>
          <Route path="/user/*" element={<DashboardLayout />}>
            <Route index element={<HomePage />} />
            <Route path="MaterialManage" element={<MaterialManage />} />
            <Route path="TopicSearch" element={<SearchPage />} />
            <Route path="Chats" element={<ChatPage />} />
            <Route path="channel/:channelId" element={<ChannelPage />} />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<PageFound />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
