import { toast } from "@/components/ui/toast";

/** Reports the result of an action. Errors stay longer and are announced at once. */
export function showToast(message: string, type: "success" | "error" = "success") {
  const isError = type === "error";
  toast.add({
    title: message,
    type,
    timeout: isError ? 10_000 : 5_000,
    priority: isError ? "high" : "low",
  });
}
