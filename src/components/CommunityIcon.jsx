import { Baby, Dumbbell, Flower2, HeartPulse, Leaf, Scale, Trophy, Users } from "lucide-react";
import { cx } from "./ui";

const map = {
  Fitness: [Dumbbell, "bg-theme-accent-soft text-theme-accent"],
  Diet: [Scale, "bg-theme-sparkle-soft text-[#4c8d1c]"],
  Women: [Flower2, "bg-pink-50 text-pink-600"],
  Family: [Baby, "bg-amber-50 text-amber-600"],
  Seniors: [HeartPulse, "bg-red-50 text-red-500"],
  Sports: [Trophy, "bg-sky-50 text-sky-600"],
  Health: [Leaf, "bg-theme-sparkle-soft text-theme-primary"],
};

export default function CommunityIcon({ category, size = 34 }) {
  const [Icon, tone] = map[category] || [Users, "bg-theme-surface-alt text-theme-primary"];
  return (
    <span className={cx("flex shrink-0 items-center justify-center rounded-xl", tone)} style={{ width: size, height: size }}>
      <Icon size={size * 0.52} />
    </span>
  );
}
