// Connection status indicator component

import { useState, useEffect } from "react";
import { Wifi, WifiOff, AlertTriangle } from "lucide-react";
import { Badge } from "../ui/badge";
import {
  projectId,
  publicAnonKey,
} from "../../utils/supabase/info";

interface ConnectionStatusProps {
  className?: string;
}

export function ConnectionStatus({
  className = "",
}: ConnectionStatusProps) {
  const [connectionStatus, setConnectionStatus] = useState<
    "online" | "offline" | "local"
  >("online");

  useEffect(() => {
    // Check if we can reach Supabase backend
    const checkConnection = async () => {
      try {
        const baseUrl = `https://${projectId}.supabase.co/functions/v1/make-server-4b22263b`;
        const controller = new AbortController();
        const timeoutId = setTimeout(
          () => controller.abort(),
          3000,
        );

        const response = await fetch(`${baseUrl}/health`, {
          headers: {
            Authorization: `Bearer ${publicAnonKey}`,
          },
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (response.ok) {
          setConnectionStatus("online");
        } else {
          setConnectionStatus("local");
        }
      } catch (error) {
        setConnectionStatus("local");
      }
    };

    checkConnection();
    const interval = setInterval(checkConnection, 15000); // Check every 15 seconds

    return () => clearInterval(interval);
  }, []);

  // Only show badge when not fully online
  if (connectionStatus === "online") return null;

  return (
    <div className={className}>
      <Badge
        variant={
          connectionStatus === "offline"
            ? "destructive"
            : "secondary"
        }
        className="flex items-center gap-1"
      >
        {connectionStatus === "offline" ? (
          <>
            <WifiOff className="w-3 h-3" />
            <span className="text-xs">Offline</span>
          </>
        ) : (
          <>
            <AlertTriangle className="w-3 h-3" />
            <span className="text-xs">Local Only</span>
          </>
        )}
      </Badge>
    </div>
  );
}