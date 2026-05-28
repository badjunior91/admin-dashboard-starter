import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";
import { AuthShell } from "../components/AuthShell";
import { PasswordInput } from "../components/PasswordInput";
import { useAuth } from "../features/auth/AuthProvider";

const schema = z.object({
  identifier: z.string().min(1, "Συμπληρώστε email ή τηλέφωνο."),
  password: z.string().min(1, "Συμπληρώστε τον κωδικό πρόσβασης.")
});

type LoginForm = z.infer<typeof schema>;

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<LoginForm>({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit(async (values) => {
    await login(values.identifier, values.password);
    const target = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? "/";
    navigate(target, { replace: true });
  });

  return (
    <AuthShell>
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-mint">Σύνδεση</p>
        <h2 className="mt-3 text-3xl font-semibold text-ink">Καλώς ήρθατε</h2>
        <p className="mt-2 text-sm leading-6 text-graphite">Συνδεθείτε με email ή κινητό, με ή χωρίς +30.</p>
      </div>

      <form className="space-y-5" onSubmit={onSubmit}>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-graphite">Email ή τηλέφωνο</span>
          <input
            {...register("identifier")}
            autoComplete="username"
            placeholder="admin@example.com ή 6912345678"
            className="h-12 w-full rounded-md border border-black/15 bg-white px-4 text-ink outline-none transition focus:border-mint focus:ring-4 focus:ring-mint/15"
          />
          {errors.identifier ? <span className="mt-2 block text-sm text-coral">{errors.identifier.message}</span> : null}
        </label>

        <PasswordInput
          {...register("password")}
          label="Κωδικός πρόσβασης"
          autoComplete="current-password"
          error={errors.password?.message}
        />

        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-md bg-mint px-5 font-semibold text-white transition hover:bg-[#0b8768] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogIn className="h-5 w-5" />
            Είσοδος
          </button>
          <Link
            to="/forgot-password"
            className="inline-flex h-12 items-center justify-center rounded-md border border-black/10 px-5 text-sm font-semibold text-graphite transition hover:border-mint hover:text-mint"
          >
            Ξέχασα τον κωδικό
          </Link>
        </div>
      </form>
    </AuthShell>
  );
}
