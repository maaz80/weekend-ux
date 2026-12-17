"use client";

import DynamicReactIcon from "@/components/ui/DynamicReactIcon";
import {
     FaUsers,
     FaLaptop,
     FaLaptopCode,
     FaSackDollar,
     FaMoneyBillWave,
     FaHandshake,
     FaTrophy,
     FaEarthAmericas,
     FaGlobe,
     FaAward,
     FaWandMagicSparkles,
     FaBrain,
     FaMicrochip,
     FaCalendarDays,
     FaRegCalendarDays,
     FaBookOpen,
     FaClock,
     FaIndianRupeeSign,
     FaRegClock,
     FaDesktop,
     FaRegCalendar,
     FaRegStar,
     FaPhone,
} from "react-icons/fa6";
import {
     FiClock,
     FiMonitor,
     FiCalendar,
     FiUsers,
     FiStar,
     FiAward,
     FiPhone,
} from "react-icons/fi";

const REACT_ICON_MAP = {
     FaUsers,
     FaLaptop,
     FaLaptopCode,
     FaSackDollar,
     FaMoneyBillWave,
     FaHandshake,
     FaTrophy,
     FaEarthAmericas,
     FaGlobe,
     FaAward,
     FaWandMagicSparkles,
     FaBrain,
     FaMicrochip,
     FaCalendarDays,
     FaRegCalendarDays,
     FaBookOpen,
     FaClock,
     FaIndianRupeeSign,
     FaRegClock,
     FaDesktop,
     FaRegCalendar,
     FaRegStar,
     FaPhone,
     FiClock,
     FiMonitor,
     FiCalendar,
     FiUsers,
     FiStar,
     FiAward,
     FiPhone,
};

const ICON_PREFIX_MAP = {
     Fa: "fa6-solid",
     Md: "material-symbols",
     Hi: "heroicons",
     Bs: "bi",
     Fi: "feather",
     Lu: "lucide",
     Tb: "tabler",
     Ri: "ri",
     Si: "simple-icons",
};

function toIconifyId(iconName) {
     const raw = iconName.trim();
     if (raw.includes(":") || raw.includes("/") || /^(https?:|\/)/i.test(raw)) {
          return raw;
     }
     const prefixMatch = raw.match(/^(Fa|Md|Hi|Bs|Fi|Lu|Tb|Ri|Si)([A-Z].*)$/);
     if (prefixMatch) {
          const [, prefix, rest] = prefixMatch;
          const pack = ICON_PREFIX_MAP[prefix] || "fa6-solid";
          const slug = rest.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
          return `${pack}:${slug}`;
     }
     return raw;
}

export default function SmartReactIcon({ iconName, size = 20, className = "" }) {
     if (!iconName || !iconName.trim()) return null;
     const trimmed = iconName.trim();
     const matchedKey = Object.keys(REACT_ICON_MAP).find(
          (key) => key.toLowerCase() === trimmed.toLowerCase()
     );
     if (matchedKey) {
          const IconComponent = REACT_ICON_MAP[matchedKey];
          return <IconComponent size={size} className={className} aria-hidden="true" />;
     }
     return <DynamicReactIcon iconName={toIconifyId(trimmed)} size={size} className={className} />;
}
