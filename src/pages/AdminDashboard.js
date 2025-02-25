import React from "react";
import Navbaracc from "../components/Navbaracc";
import UserApproval from "../components/UserApproval";
import Sidebarsite from "../components/sidebar1"; 

const AdminDashboard = () => {
  return (
    <div className="flex">
      <Navbaracc />
        

      
      <div className="flex-1 p-6 ml-64">
      <Sidebarsite />

        <UserApproval />
      </div>
    </div>
  );
};

export default AdminDashboard;
