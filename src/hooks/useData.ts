import { useContext } from "react";
import { DataContext } from "@/contexts/DataContext";

/**
 * Stable hook wrapper around DataContext.
 * Keeping this in a dedicated module avoids Fast Refresh "incompatible export" issues.
 */
export function useData() {
    const ctx = useContext(DataContext);
    if (!ctx) {
        throw new Error("useData must be used within a DataProvider");
    }
    return ctx;
}

export default useData;
