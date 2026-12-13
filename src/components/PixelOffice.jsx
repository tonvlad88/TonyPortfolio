import { employees } from "@/constants/company";
import { cn } from "@/lib/utils";

/** One pixel-art desk, drawn on a 32x32 grid and seen from behind the chair. */
const Desk = ({ colors, index }) => (
  <svg
    viewBox="0 0 32 32"
    shapeRendering="crispEdges"
    aria-hidden="true"
    className="block w-full"
  >
    {/* monitor */}
    <rect x="8" y="1" width="16" height="11" fill="#0b1018" />
    <rect x="9" y="2" width="14" height="9" fill="#16283a" />
    {[3, 5, 7, 9].map((y, line) => (
      <rect
        key={y}
        className="office-code"
        style={{ animationDelay: `${index * 0.35 + line * 0.5}s` }}
        x={line % 2 ? 12 : 10}
        y={y}
        width={[9, 7, 11, 5][(line + index) % 4]}
        height="1"
        fill={line % 2 ? "#e8c468" : "#6fd3cf"}
      />
    ))}
    <rect x="14" y="12" width="4" height="2" fill="#0b1018" />

    {/* desk */}
    <rect x="1" y="14" width="30" height="4" fill="#a8713f" />
    <rect x="1" y="17" width="30" height="1" fill="#6f4624" />
    <rect x="2" y="18" width="2" height="8" fill="#6f4624" />
    <rect x="28" y="18" width="2" height="8" fill="#6f4624" />
    <rect x="25" y="12" width="3" height="2" fill="#f1f1ea" />

    {/* worker */}
    <g className="office-worker" style={{ animationDelay: `${index * 0.45}s` }}>
      <rect x="12" y="12" width="8" height="6" fill={colors.hair} />
      <rect x="11" y="14" width="1" height="2" fill={colors.skin} />
      <rect x="20" y="14" width="1" height="2" fill={colors.skin} />
      <rect x="14" y="18" width="4" height="1" fill={colors.skin} />
      <rect x="10" y="19" width="12" height="7" fill={colors.shirt} />
      <rect x="8" y="18" width="2" height="5" fill={colors.shirt} />
      <rect x="22" y="18" width="2" height="5" fill={colors.shirt} />
      <rect x="8" y="17" width="2" height="1" fill={colors.skin} />
      <rect x="22" y="17" width="2" height="1" fill={colors.skin} />
    </g>

    {/* chair */}
    <rect x="11" y="24" width="10" height="5" fill="#2a3342" />
    <rect x="15" y="29" width="2" height="2" fill="#1a212c" />
    <rect x="12" y="31" width="8" height="1" fill="#1a212c" />
  </svg>
);

const Wall = () => (
  <svg
    viewBox="0 0 160 28"
    preserveAspectRatio="xMidYMax slice"
    shapeRendering="crispEdges"
    aria-hidden="true"
    className="block w-full h-20 sm:h-auto"
  >
    <rect width="160" height="28" fill="#24344a" />
    <rect y="26" width="160" height="2" fill="#172231" />

    {/* bookshelf */}
    <rect x="30" y="5" width="24" height="21" fill="#6f4624" />
    {[7, 14, 21].map((y, row) => (
      <g key={y}>
        <rect x="31" y={y - 1} width="22" height="6" fill="#3d2614" />
        {["#c2504a", "#38a3a5", "#d3b03c", "#8465b8", "#4c8f4f", "#d98032"].map((fill, i) => (
          <rect key={fill} x={32 + ((i + row * 2) % 6) * 3.5} y={y} width="2.5" height="5" fill={fill} />
        ))}
      </g>
    ))}

    {/* window at night */}
    <rect x="66" y="4" width="28" height="16" fill="#8ea0b5" />
    <rect x="67" y="5" width="12" height="14" fill="#0f1b30" />
    <rect x="81" y="5" width="12" height="14" fill="#0f1b30" />
    <rect x="87" y="7" width="3" height="3" fill="#f3e9b5" />
    <rect x="70" y="8" width="1" height="1" fill="#fff" />
    <rect x="75" y="12" width="1" height="1" fill="#fff" />
    <rect x="84" y="14" width="1" height="1" fill="#fff" />

    {/* plan board */}
    <rect x="106" y="5" width="22" height="14" fill="#e9ece8" />
    <rect x="108" y="7" width="5" height="4" fill="#d3b03c" />
    <rect x="115" y="7" width="5" height="4" fill="#38a3a5" />
    <rect x="108" y="13" width="5" height="4" fill="#c2504a" />
    <rect x="115" y="13" width="11" height="1" fill="#8793a3" />
    <rect x="115" y="15" width="8" height="1" fill="#8793a3" />
  </svg>
);

/** The office floor. Each desk is a button that picks who the page describes. */
export const PixelOffice = ({ selectedId, onSelect }) => (
  <div className="overflow-hidden rounded-lg border border-border">
    <Wall />
    <div
      role="group"
      aria-label="Choose an employee"
      className="office-floor grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-4 p-4 sm:px-10 sm:py-6"
    >
      {employees.map((employee, index) => {
        const selected = employee.id === selectedId;
        return (
          <button
            key={employee.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(employee.id)}
            className={cn(
              "flex flex-col items-center rounded-md p-2 transition-colors cursor-pointer",
              selected ? "bg-black/35" : "hover:bg-black/15"
            )}
          >
            <span className="block w-24 sm:w-32">
              <Desk colors={employee.colors} index={index} />
            </span>
            <span
              className={cn(
                "mt-2 rounded px-2 py-0.5 text-sm font-semibold",
                selected ? "bg-[#f3e9b5] text-[#172231]" : "bg-[#172231] text-white"
              )}
            >
              {employee.role}
            </span>
          </button>
        );
      })}
    </div>
  </div>
);
