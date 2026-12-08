import { Star } from "lucide-react";

export default function Stars({ note, size = 16 }: { note: number; size?: number }) {
  return (
    <span role="img" aria-label={`Note : ${note} sur 5`} className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          aria-hidden="true"
          className={i <= note ? "text-amber-400 fill-amber-400" : "text-[#d9d9d9]"}
        />
      ))}
    </span>
  );
}
