import { Link, useLocation } from "wouter";
import { Home, Swords, BarChart2, Apple, User } from "lucide-react";

export function BottomNav() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: Home, label: "Home" },
    { href: "/quest", icon: Swords, label: "Quest" },
    { href: "/progress", icon: BarChart2, label: "Progress" },
    { href: "/nutrition", icon: Apple, label: "Nutrition" },
    { href: "/profile", icon: User, label: "Profile" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#12121a]/95 backdrop-blur-md border-t border-[#00d4ff]/15 max-w-[480px] mx-auto pb-4 pt-2 px-2">
      <div className="flex justify-around items-center">
        {navItems.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200 ${
                  isActive
                    ? "text-[#00d4ff]"
                    : "text-gray-600 hover:text-gray-400"
                }`}
                style={isActive ? { filter: "drop-shadow(0 0 6px rgba(0,212,255,0.5))" } : {}}
              >
                <Icon size={isActive ? 22 : 20} strokeWidth={isActive ? 2.5 : 1.8} />
                <span className={`font-game tracking-wider transition-all ${isActive ? "text-[9px] text-[#00d4ff]" : "text-[8px] text-gray-700"}`}>
                  {item.label.toUpperCase()}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
