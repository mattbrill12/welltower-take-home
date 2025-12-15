import React from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, ScrollText, Building2 } from "lucide-react";

interface SidebarProps {
    className?: string; // Allow passing standard className for layout adjustments if needed
}

const Sidebar: React.FC<SidebarProps> = ({ className }) => {
    const location = useLocation();

    const isActive = (path: string) => location.pathname === path;

    return (
        <div className={`w-64 bg-slate-900 text-white min-h-screen flex flex-col ${className}`}>
            {/* Logo / Brand Area */}
            <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
                <div className="p-2 bg-blue-600 rounded-lg">
                    <Building2 className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="text-lg font-bold tracking-tight">Welltower</h1>
                    <p className="text-xs text-slate-400 uppercase tracking-wider">Rent Roll</p>
                </div>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 py-6 px-3 space-y-1">
                <Link
                    to="/"
                    className={`flex items-center px-3 py-3 rounded-lg transition-colors group ${isActive("/")
                            ? "bg-blue-600 text-white shadow-md"
                            : "text-slate-300 hover:bg-slate-800 hover:text-white"
                        }`}
                >
                    <LayoutDashboard className={`w-5 h-5 mr-3 ${isActive("/") ? "text-white" : "text-slate-400 group-hover:text-white"}`} />
                    <span className="font-medium text-sm">Dashboard</span>
                </Link>

                <Link
                    to="/rent-roll"
                    className={`flex items-center px-3 py-3 rounded-lg transition-colors group ${isActive("/rent-roll")
                            ? "bg-blue-600 text-white shadow-md"
                            : "text-slate-300 hover:bg-slate-800 hover:text-white"
                        }`}
                >
                    <ScrollText className={`w-5 h-5 mr-3 ${isActive("/rent-roll") ? "text-white" : "text-slate-400 group-hover:text-white"}`} />
                    <span className="font-medium text-sm">Rent Roll</span>
                </Link>
            </nav>

            {/* Footer / User Area (Optional placeholder) */}
            <div className="p-4 border-t border-slate-800">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold">
                        AD
                    </div>
                    <div>
                        <p className="text-sm font-medium">Admin User</p>
                        <p className="text-xs text-slate-500">View Only</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
