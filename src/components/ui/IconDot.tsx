import type { LucideIcon } from "lucide-react";

/** Pastille texturée à placer dans un bouton `.btn-icon-pill`. */
export default function IconDot({ icon: Icon, size = 15 }: { icon: LucideIcon; size?: number }) {
  return (
    <span className="btn-icon-dot" aria-hidden="true">
      <Icon size={size} strokeWidth={2.25} />
    </span>
  );
}
