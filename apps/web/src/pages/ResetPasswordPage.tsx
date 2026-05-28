import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { AuthShell } from "../components/AuthShell";
import { PasswordInput } from "../components/PasswordInput";
import { useToast } from "../features/toast/ToastProvider";
import { api } from "../lib/api";
import { messageFor } from "../lib/messages";

const schema = z
  .object({
    password: z.string().min(8, "Ο κωδικός πρέπει να έχει τουλάχιστον 8 χαρακτήρες."),
    confirmPassword: z.string().min(1, "Επιβεβαιώστε τον νέο κωδικό.")
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Οι κωδικοί δεν ταιριάζουν.",
    path: ["confirmPassword"]
  });

type ResetForm = z.infer<typeof schema>;

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const navigate = useNavigate();
  const { showToast } = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<ResetForm>({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit(async (values) => {
    if (!token) {
      showToast("error", "Λείπει ο σύνδεσμος επαναφοράς.");
      return;
    }

    try {
      await api.post("/auth/reset-password", { token, password: values.password });
      showToast("success", "Ο κωδικός άλλαξε επιτυχώς.");
      navigate("/login", { replace: true });
    } catch (error: any) {
      showToast("error", messageFor(error?.response?.data?.code));
    }
  });

  return (
    <AuthShell>
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-mint">Νέος κωδικός</p>
        <h2 className="mt-3 text-3xl font-semibold text-ink">Επαναφορά κωδικού</h2>
        <p className="mt-2 text-sm leading-6 text-graphite">Ορίστε νέο κωδικό για τον λογαριασμό σας.</p>
      </div>

      <form className="space-y-5" onSubmit={onSubmit}>
        <PasswordInput
          {...register("password")}
          label="Νέος κωδικός"
          autoComplete="new-password"
          error={errors.password?.message}
        />
        <PasswordInput
          {...register("confirmPassword")}
          label="Επιβεβαίωση κωδικού"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
        />
        <button
          type="submit"
          disabled={isSubmitting || !token}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-mint px-5 font-semibold text-white transition hover:bg-[#0b8768] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <KeyRound className="h-5 w-5" />
          Αλλαγή κωδικού
        </button>
        <Link to="/login" className="block text-center text-sm font-semibold text-mint hover:text-[#0b8768]">
          Επιστροφή στη σύνδεση
        </Link>
      </form>
    </AuthShell>
  );
}
