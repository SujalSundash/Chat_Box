import React from "react";
import { Routes, Route } from "react-router-dom";

import SideBar from "./Components/SideBar/SideBar";
import Home from "./Components/Home/Home";
import Settings from "./Pages/Setting/Settings";
import CallPage from "./Pages/CallPage/CallPage";

const App = () => {
  return (
    <>
      <Home />
      <Routes>
        <Route path="/sidebar" element={<SideBar />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/callingpage" element={<CallPage/>} />
      </Routes>
    </>
  );
};

export default App;
