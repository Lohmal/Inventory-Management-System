import { cn } from "@/lib/utils";

// [width, height] in % of the shelf bay; one box per shelf at most is highlighted.
const shelves = [
  {
    boxes: [[24, 62], [16, 88, true], [30, 48], [18, 72]],
    tags: [["Koli bandı", "48"], ["Etiket rulosu", "120"], ["Barkod okuyucu", "6"]],
  },
  {
    boxes: [[34, 80], [20, 54], [14, 70], [20, 92]],
    tags: [["Klavye", "32"], ["Ağ kablosu", "85"], ["Monitör", "14"]],
  },
  {
    boxes: [[18, 56], [28, 84], [22, 66, true], [22, 46]],
    tags: [["Vida M4", "900"], ["Eldiven", "60"], ["Matkap ucu", "27"]],
  },
] as const;

const ShelfArt = ({ className }: { className?: string }) => (
  <div aria-hidden="true" className={cn("flex min-w-0 flex-col border-x-8 border-white/15", className)}>
    {shelves.map(({ boxes, tags }, i) => (
      <div key={i} className="flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1 items-end justify-between px-3 pt-4">
          {boxes.map(([w, h, highlighted], j) => (
            <div
              key={j}
              style={{ width: `${w}%`, height: `${h}%` }}
              className={cn(
                "relative rounded-t-sm",
                highlighted ? "bg-signal" : j % 2 ? "bg-white/25" : "bg-white/[0.14]"
              )}
            >
              <span className="absolute inset-y-0 left-1/2 w-2 -translate-x-1/2 bg-brand/25" />
            </div>
          ))}
        </div>
        <div className="flex justify-around gap-2 bg-white/15 px-2 py-1.5">
          {tags.map(([name, count]) => (
            <span
              key={name}
              className="flex min-w-0 items-center gap-2 rounded-[3px] bg-white px-2 py-0.5 text-xs text-brand max-sm:last:hidden"
            >
              <span className="truncate">{name}</span>
              <b className="tabular-nums">{count}</b>
            </span>
          ))}
        </div>
      </div>
    ))}
  </div>
);

export default ShelfArt;
