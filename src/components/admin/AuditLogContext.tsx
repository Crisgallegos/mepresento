"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useState,
} from "react";
import type { AdminAccount, AuditActionType, AuditLogEntry } from "@/types";

interface NewAuditInput {
  actionType: AuditActionType;
  actionLabel: string;
  targetType: string;
  targetLabel: string;
  reason: string;
}

interface AuditLogContextValue {
  admin: AdminAccount;
  sessionEntries: AuditLogEntry[];
  recordDemoAction: (input: NewAuditInput) => void;
}

const AuditLogContext = createContext<AuditLogContextValue | null>(null);

export function AuditLogProvider({
  admin,
  children,
}: {
  admin: AdminAccount;
  children: ReactNode;
}) {
  const [sessionEntries, setSessionEntries] = useState<AuditLogEntry[]>([]);

  const recordDemoAction = useCallback(
    (input: NewAuditInput) => {
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, "0");
      const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
        now.getDate()
      )} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

      const entry: AuditLogEntry = {
        id: `demo-log-${Date.now()}`,
        timestamp,
        adminName: admin.fullName,
        adminRoleLabel: admin.roleLabel,
        actionType: input.actionType,
        actionLabel: input.actionLabel,
        targetType: input.targetType,
        targetLabel: input.targetLabel,
        reason: input.reason.trim(),
        isDemoSessionEntry: true,
        isExample: true,
      };

      setSessionEntries((prev) => [entry, ...prev]);
    },
    [admin.fullName, admin.roleLabel]
  );

  return (
    <AuditLogContext.Provider
      value={{ admin, sessionEntries, recordDemoAction }}
    >
      {children}
    </AuditLogContext.Provider>
  );
}

export function useAuditLog() {
  const ctx = useContext(AuditLogContext);
  if (!ctx) {
    throw new Error("useAuditLog debe usarse dentro de AuditLogProvider");
  }
  return ctx;
}

