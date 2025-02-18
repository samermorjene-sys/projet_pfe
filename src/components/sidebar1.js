export default function Sidebar() {
    return (
      <div className="h-screen w-64 bg-gray-900 text-white fixed top-9 left-0 flex flex-col p-5">

  
        {/* Menu Items */}
        <div className="mt-8 space-y-2">
          <h2 className="text-gray-400 text-sm uppercase">Main Menu</h2>
          <SidebarItem icon="🏠" text="Dashboard" />
          <SidebarItem icon="📄" text="Overview" />
          <SidebarItem icon="📊" text="Analytic" />
  
          <h2 className="text-gray-400 text-sm uppercase mt-4">General</h2>
          <SidebarItem icon="📁" text="Projects"  />
          <SidebarItem icon="👥" text="Groups" />
          <SidebarItem icon="📑" text="Reports" />
  
          <h2 className="text-gray-400 text-sm uppercase mt-4">Account</h2>
          <SidebarItem icon="⚙️" text="Profile" />
          <SidebarItem icon="🔧" text="Settings" />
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
  