import { Outlet, NavLink, useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { LayoutDashboard, Calendar, Clock, Users, LogOut } from "lucide-react";

export default function DashboardLayout() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { to: "/", icon: <LayoutDashboard size={20} />, label: "Dashboard" },
    { to: "/appointments", icon: <Calendar size={20} />, label: "Appointments" },
    { to: "/slots", icon: <Clock size={20} />, label: "Slots" },
    { to: "/patients", icon: <Users size={20} />, label: "Patients" },
  ];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground font-sans">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 bg-[#111827] border-r border-border shadow-sm flex flex-col transition-all">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <img 
            src="https://res.cloudinary.com/dnjezww3b/image/upload/v1781445954/ChatGPT_Image_Jun_14__2026__07_34_43_PM-removebg-preview_q5irh3.png" 
            alt="Clinic Logo" 
            className="h-10 object-contain"
          />
        </div>
        
        <div className="p-4 flex-1">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4 mt-2 px-3">Menu</div>
          <nav className="space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    isActive 
                      ? "bg-primary/20 text-primary" 
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  }`
                }
              >
                {item.icon}
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold uppercase">
              {user?.username?.[0] || 'A'}
            </div>
            <div>
              <p className="text-sm font-medium">{user?.username}</p>
              <p className="text-xs text-muted-foreground capitalize">{user?.role?.toLowerCase()}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-3 py-2 text-sm font-medium text-muted-foreground rounded-md hover:bg-destructive/20 hover:text-destructive transition-colors"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-background">
        <header className="h-16 bg-card border-b border-border flex items-center px-8 shadow-sm z-10 flex-shrink-0">
          <h2 className="text-lg font-semibold text-card-foreground">Clinic Management System</h2>
        </header>
        <div className="flex-1 overflow-auto p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
