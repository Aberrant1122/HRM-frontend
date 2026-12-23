"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  getDepartments,
  createDepartment as apiCreateDepartment,
  deleteDepartment as apiDeleteDepartment,
  type Department,
} from "@/lib/actions/department.actions";

export { type Department } from "@/lib/actions/department.actions";

export function useDepartments() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  const [loadError, setLoadError] = useState<"session" | "denied" | "failed" | null>(null);
  const request = useRef<AbortController | null>(null);

  const refreshDepartments = useCallback(async () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setIsLoading(true);
    try {
      const result = await getDepartments(controller.signal);
      if (controller.signal.aborted) return false;
      if (!result.data) {
        setLoadError(result.status === 401 ? "session" : result.status === 403 ? "denied" : "failed");
        setDepartments([]);
        return false;
      }
      setLoadError(null);
      setDepartments(result.data);
      return true;
    } catch {
      if (!controller.signal.aborted) {
        setLoadError("failed");
        setDepartments([]);
      }
      return false;
    } finally {
      if (!controller.signal.aborted) {
        setIsInitialLoading(false);
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void refreshDepartments();
    return () => request.current?.abort();
  }, [refreshDepartments]);

  const addDepartment = async (name: string, description?: string): Promise<{ success: boolean; message: string; department?: Department; archivedDepartment?: Department }> => {
    if (!name.trim()) {
      return { success: false, message: "Department name is required" };
    }

    // Client-side duplicate check (case-insensitive) to avoid unnecessary API calls
    const trimmed = name.trim();
    const exists = departments.some(
      (dept) => dept.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      return { success: false, message: "Department already exists" };
    }

    setIsLoading(true);

    try {
      const result = await apiCreateDepartment(trimmed, description?.trim());
      if (result.status === 401) setLoadError("session");
      
      if (result.data) {
        // Add the new department to the local state
        setDepartments((prev) => [...prev, result.data!]);
        const msg = result.status === 200 ? "Department restored successfully" : "Department added successfully";
        return { success: true, message: msg, department: result.data };
      } else {
        return { success: false, message: result.error || "Failed to add department", archivedDepartment:result.archivedDepartment };
      }
    } catch (error) {
      console.error("Error adding department:", error);
      return { success: false, message: "Failed to add department" };
    } finally {
      setIsLoading(false);
    }
  };

  const deleteDepartment = async (id: number): Promise<{ success: boolean; message: string }> => {
    setIsLoading(true);

    try {
      const result = await apiDeleteDepartment(id);
      
      if (result.success) {
        // Remove the department from local state
        setDepartments((prev) => prev.filter((dept) => dept.id !== id));
        return { success: true, message: "Department deleted successfully" };
      } else {
        return { success: false, message: result.error || "Failed to delete department" };
      }
    } catch (error) {
      console.error("Error deleting department:", error);
      return { success: false, message: "Failed to delete department" };
    } finally {
      setIsLoading(false);
    }
  };

  const getDepartmentByName = (name: string): Department | undefined => {
    const query = name?.toLowerCase();
    return departments.find((dept) => dept.name.toLowerCase() === query);
  };

  const getDepartmentById = (id: number): Department | undefined => {
    return departments.find((dept) => dept.id === id);
  };

  return {
    departments,
    isLoading,
    isInitialLoading,
    loadError,
    addDepartment,
    deleteDepartment,
    getDepartmentByName,
    getDepartmentById,
    refreshDepartments,
  };
}
