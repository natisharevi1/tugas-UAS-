import type { ReactNode } from "react";

type AlertType = "error" | "success" | "info" | "warning";

const STYLES: Record<AlertType, string> = {
  error: "border-[#ecd0cb] border-l-[#b42318] bg-[#fdf2f0] text-[#7a1a12]",
  success: "border-[#cfe3d3] border-l-[#2f7a48] bg-[#f2f8f3] text-[#285433]",
  info: "border-ink/15 border-l-ink bg-paper text-ink",
  warning: "border-[#eedcb2] border-l-[#b07b12] bg-[#fdf7e7] text-[#6b4e12]",
};

export default function Alert({
  type = "info",
  children,
  className = "",
}: {
  type?: AlertType;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={`border border-l-4 px-4 py-3 text-sm leading-relaxed ${STYLES[type]} ${className}`}
    >
      {children}
    </div>
  );
}
