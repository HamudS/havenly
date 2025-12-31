"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { useState, useEffect, type ReactNode } from "react";
import { createQueryClient } from "@/lib/query-client";

interface QueryProviderProps {
  children: ReactNode;
}

// Lazy load devtools to avoid hydration issues
function ReactQueryDevtoolsProduction() {
  return null;
}

export function QueryProvider({ children }: QueryProviderProps) {
  // Create a new QueryClient instance for each session
  // This prevents data from being shared between users
  const [queryClient] = useState(() => createQueryClient());
  const [showDevtools, setShowDevtools] = useState(false);

  useEffect(() => {
    // Only show devtools in development after mount
    if (process.env.NODE_ENV === "development") {
      setShowDevtools(true);
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {showDevtools && <LazyDevtools />}
    </QueryClientProvider>
  );
}

// Separate component for lazy loading devtools
function LazyDevtools() {
  const [DevtoolsComponent, setDevtoolsComponent] = useState<React.ComponentType<any> | null>(null);

  useEffect(() => {
    // Dynamically import devtools only in development
    import("@tanstack/react-query-devtools").then((mod) => {
      setDevtoolsComponent(() => mod.ReactQueryDevtools);
    });
  }, []);

  if (!DevtoolsComponent) return null;

  return <DevtoolsComponent initialIsOpen={false} position="bottom" />;
}
