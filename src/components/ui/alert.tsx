"use client";
import { cn } from "@/lib/utils";
import { CheckCircle, XCircle, Info, AlertTriangle, X } from "lucide-react";
import { useState } from "react";

type AlertType = "success" | "error" | "info" | "warning";

interface AlertProps {
  type: AlertType;
  message: string;
  dismissible?: boolean;
}

const icons = {
  success: CheckCircle,
  error: XCircle,
  info: Info,
  warning: AlertTriangle,
};

const styles = {
  success: "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
  error: "bg-red-500/10 border-red-500/30 text-red-400",
  info: "bg-blue-500/10 border-blue-500/30 text-blue-400",
  warning: "bg-amber-500/10 border-amber-500/30 text-amber-400",
};

export function Alert({ type, message, dismissible }: AlertProps) {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  const Icon = icons[type];
  return (
    <div className={cn("flex items-start gap-3 rounded-lg border px-4 py-3 text-sm", styles[type])}>
      <Icon className="h-4 w-4 mt-0.5 shrink-0" />
      <span className="flex-1">{message}</span>
      {dismissible && (
        <button onClick={() => setVisible(false)}>
          <X className="h-4 w-4 opacity-60 hover:opacity-100" />
        </button>
      )}
    </div>
  );
}
