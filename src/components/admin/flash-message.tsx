import { CircleAlert, CircleCheck } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function FlashMessage({
  message,
  variant = "success",
}: {
  message?: string;
  variant?: "success" | "destructive";
}) {
  if (!message) {
    return null;
  }

  const success = variant === "success";

  return (
    <Alert
      variant={success ? "default" : "destructive"}
      className={
        success
          ? "border-[#8bbb92] bg-[#e0ebe1] text-[#12544f] [&>svg]:text-[#2a835f]"
          : undefined
      }
    >
      {success ? <CircleCheck aria-hidden="true" /> : <CircleAlert aria-hidden="true" />}
      <AlertTitle>{success ? "Berhasil" : "Tidak dapat diproses"}</AlertTitle>
      <AlertDescription className={success ? "text-[#1a4241]" : undefined}>
        {message}
      </AlertDescription>
    </Alert>
  );
}
