import { FieldError } from "@/components/field-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function DateField({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (date: string) => void;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="tracker-date">Date (server time)</Label>
      <Input
        id="tracker-date"
        type="date"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "tracker-date-error" : undefined}
      />
      <FieldError id="tracker-date-error" message={error} />
    </div>
  );
}
