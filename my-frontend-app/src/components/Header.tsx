import type { ConnectionState } from "../types";
import { ConnectionIndicator } from "./ConnectionIndicator";

interface HeaderProps {
  transformerId: string;
  connection: ConnectionState;
}

export function Header({ transformerId, connection }: HeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h1 className="font-sans text-lg font-bold tracking-tight text-ink">
          Transformer Digital Twin
        </h1>
        <p className="font-mono text-xs font-medium text-muted">{transformerId}</p>
      </div>
      <ConnectionIndicator state={connection} className="mt-1 shrink-0" />
    </div>
  );
}
