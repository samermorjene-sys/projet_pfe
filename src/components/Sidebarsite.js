import { Link } from "react-router-dom";
export default function Sidebarsite() {
    return (
      <div className="h-screen w-64 bg-gray-900 text-white fixed top-9 left-0 flex flex-col p-5">

          {/* Menu Items */}
        <div className="mt-8 space-y-2">
          <h2 className="text-gray-400 text-sm uppercase">menu principal</h2>
          <Link to="/admin-dashboard ">
          <SidebarItem icon="👥" text="invitations"  /> 
          </Link>
          <SidebarItem icon="📊" text="Sites" />
        </div>
        </div>
      
    );
  }
  
  function SidebarItem({ icon, text, active }) {
    return (
      <div
        className={`flex items-center space-x-2 p-2 rounded-lg cursor-pointer transition ${
          active ? "bg-gray-700" : "hover:bg-gray-800"
        }`}
      >
        <span>{icon}</span>
        <span>{text}</span>
      </div>
    );
  }
  