import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import type { InputHTMLAttributes } from "react";

type PasswordInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

export function PasswordInput({ label, error, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-graphite">{label}</span>
      <div className="relative">
        <input
          {...props}
          type={visible ? "text" : "password"}
          className="h-12 w-full rounded-md border border-black/15 bg-white px-4 pr-12 text-ink outline-none transition focus:border-mint focus:ring-4 focus:ring-mint/15"
        />
        <button
          type="button"
          aria-label={visible ? "Απόκρυψη κωδικού" : "Εμφάνιση κωδικού"}
          onClick={() => setVisible((current) => !current)}
          className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-md text-graphite hover:bg-black/5"
        >
          {visible ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
        </button>
      </div>
      {error ? <span className="mt-2 block text-sm text-coral">{error}</span> : null}
    </label>
  );
}
