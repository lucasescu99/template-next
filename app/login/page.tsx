"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import styles from "./Login.module.scss";
import { signIn } from "@/server/users"
import toast, { Toaster } from "react-hot-toast"
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { useEffect } from "react";


const formSchema = z.object({
  email: z.email(),
  password: z.string().min(6, "Mínimo 6 caracteres"),
});

type FormValues = z.infer<typeof formSchema>;

export default function LoginPage() {
  const router = useRouter()
  const { useSession } = authClient
  const { data } = useSession()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: FormValues) => {
    toast.loading("Iniciando Sesion", { position: "bottom-right" })
    try {
      const { email, password } = values
      const { success, message, error } = await signIn(email, password)

      if (success) {
        toast.dismiss();
        toast.success(message, { position: "bottom-right" })
        router.push("/")
      }
      if (error) {
        toast.dismiss();
        toast.error(message, { position: "bottom-right" })
      }
    } catch (_error) {
      toast.dismiss();
      toast.error("Error inesperado al iniciar sesion.", { position: "bottom-right" })
    }
  };

  useEffect(() => {
    if (data) {
      router.push("/")
    }
  }, [data])

  return (
    <main className={styles.container}>
      <section className={styles.card}>
        <h1 className={styles.title}>Iniciar sesión</h1>
        <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
          <label className={styles.label} htmlFor="email">Correo</label>
          <input
            className={styles.input}
            id="email"
            type="email"
            placeholder="tu@email.com"
            {...register("email")}
            aria-invalid={!!errors.email || undefined}
          />
          {errors.email && <span className={styles.error}>{errors.email.message}</span>}

          <label className={styles.label} htmlFor="password">Contraseña</label>
          <input
            className={styles.input}
            id="password"
            type="password"
            placeholder="••••••••"
            {...register("password")}
            aria-invalid={!!errors.password || undefined}
          />
          {errors.password && <span className={styles.error}>{errors.password.message}</span>}

          <button className={styles.button} type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Entrando..." : "Entrar"}
          </button>
        </form>
        <p className={styles.meta}>
          ¿No tienes cuenta? <Link className={styles.link} href="/register">Regístrate</Link>
        </p>
      </section>
      <Toaster />
    </main>
  );
}


