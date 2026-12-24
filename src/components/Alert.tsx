import type { ReactNode } from "react";

type AlertType = "error" | "success" | "info" | "warning";

const STYLES: Record<AlertType, string> = {
  error: "border-[#f0c6c2] bg-[#fef3f2] text-[#8a1c14]",
  success: "border-[#c7e0cd] bg-[#f0f8f1] text-[#285433]",
  info: "border-[#e2daf7] bg-[#f6f1fe] text-[#4a3d6b]",
  warning: "border-[#f1ddb0] bg-[#fff9e8] text-[#6b4e12]",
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
      className={`rounded-xl border px-4 py-3 text-sm leading-relaxed ${STYLES[type]} ${className}`}
    >
      {children}
    </div>
  );
}
