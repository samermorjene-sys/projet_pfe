import React from "react";
import Navbaracc from "../components/Navbaracc";
import Sidebar2 from "../components/sidebar2";
import Tadmin from "../components/tadmin";


const TechnicianDashboard = () => {
  return (
    <div className="flex">
      <Navbaracc />
        
 <div className="flex-1 p-6 ml-64">
      <Sidebar2/>
      <Tadmin/>

        
      </div>
      
      </div>
      

  );
};

export default TechnicianDashboard;
