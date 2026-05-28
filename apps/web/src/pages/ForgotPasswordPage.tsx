import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { z } from "zod";
import { AuthShell } from "../components/AuthShell";
import { useToast } from "../features/toast/ToastProvider";
import { api } from "../lib/api";
import { messageFor } from "../lib/messages";

const schema = z.object({
  identifier: z.string().min(1, "Συμπληρώστε email ή τηλέφωνο.")
});

type ForgotForm = z.infer<typeof schema>;

export function ForgotPasswordPage() {
  const { showToast } = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<ForgotForm>({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await api.post("/auth/forgot-password", values);
      showToast("success", "Αν υπάρχει λογαριασμός, θα σταλεί σύνδεσμος ανάκτησης.");
    } catch (error: any) {
      showToast("error", messageFor(error?.response?.data?.code));
    }
  });

  return (
    <AuthShell>
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-mint">Ανάκτηση</p>
        <h2 className="mt-3 text-3xl font-semibold text-ink">Ξεχάσατε τον κωδικό;</h2>
        <p className="mt-2 text-sm leading-6 text-graphite">Θα δημιουργηθεί ασφαλής σύνδεσμος επαναφοράς.</p>
      </div>

      <form className="space-y-5" onSubmit={onSubmit}>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-graphite">Email ή τηλέφωνο</span>
          <input
            {...register("identifier")}
            placeholder="admin@example.com ή +306912345678"
            className="h-12 w-full rounded-md border border-black/15 bg-white px-4 text-ink outline-none transition focus:border-mint focus:ring-4 focus:ring-mint/15"
          />
          {errors.identifier ? <span className="mt-2 block text-sm text-coral">{errors.identifier.message}</span> : null}
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-ink px-5 font-semibold text-white transition hover:bg-graphite disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Mail className="h-5 w-5" />
          Αποστολή συνδέσμου
        </button>
        <Link to="/login" className="block text-center text-sm font-semibold text-mint hover:text-[#0b8768]">
          Επιστροφή στη σύνδεση
        </Link>
      </form>
    </AuthShell>
  );
}
