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
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#12121a]/90 backdrop-blur-md border-t border-[#00d4ff]/15 px-6 pb-safe pt-2 md:max-w-[480px] md:mx-auto pb-4">
      <div className="flex justify-between items-center">
        {navItems.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <div 
                className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all duration-300 ${
                  isActive 
                    ? "text-[#00d4ff] glow-blue-sm scale-110" 
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                <Icon size={isActive ? 24 : 20} strokeWidth={isActive ? 2.5 : 2} />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
