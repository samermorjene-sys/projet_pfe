import React from "react";
import Navbaracc from "../components/Navbaracc";
import UserApproval from "../components/UserApproval";
import Sidebarsite from "../components/Sidebarsite"; 

const AdminDashboard = () => {
  return (
    <div className="flex">
      {/* Sidebar */}
      <Sidebarsite />

      {/* Contenu principal avec une marge à gauche */}
      <div className="flex-1 p-6 ml-64">
        <Navbaracc />

        <UserApproval />
      </div>
    </div>
  );
};

export default AdminDashboard;
