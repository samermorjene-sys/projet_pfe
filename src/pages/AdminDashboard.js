import React from "react";
import Navbaracc from "../components/Navbaracc";
import Sidebarsite from "../components/sidebar1"; 
import Tadmin from "../components/tadmin";
import Static from "../components/static";
import Notification from "../components/notification";
import Chartadmin from "../components/chartadmin";


const AdminDashboard = () => {
  return (
    <div className="flex">
      <Navbaracc />
           
      <div className="flex-1 p-6 ml-64">
      <Sidebarsite />
    <Tadmin/> 
    <Static/>
    <Notification/>
    <Chartadmin/>
       
      </div>
    </div>
  );
};

export default AdminDashboard;
