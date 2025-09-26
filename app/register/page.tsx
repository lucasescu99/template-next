"use client";

import { z } from "zod";
import Link from "next/link";
import { signUp } from "@/server/users";
import { useForm } from "react-hook-form";
import { redirect } from "next/navigation";
import styles from "./Register.module.scss";
import toast, { Toaster } from "react-hot-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const formSchema = z.object({
  name: z.string().min(2, "Mínimo 2 caracteres"),
  email: z.email(),
  password: z.string().min(6, "Mínimo 6 caracteres"),
});

type FormValues = z.infer<typeof formSchema>;

export default function RegisterPage() {
  const { useSession } = authClient
  const { data } = useSession()
  const router = useRouter()

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const onSubmit = async (values: FormValues) => {
    toast.loading("Creando", { position: "bottom-right" })
    try {
      const { name, email, password } = values
      const { success, message, error } = await signUp(email, password, name)

      if (success) {
        toast.dismiss();
        toast.success(message, { position: "bottom-right" })
        redirect("/")
      }
      if (error) {
        console.error("Error en la respuesta del registro", error)
        toast.dismiss();
        toast.error(message, { position: "bottom-right" })
      }
    } catch (error) {
      console.error("Error en el catch del registro", error)
      toast.dismiss();
      toast.error("Error inesperado al crear la cuenta.", { position: "bottom-right" })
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
        <h1 className={styles.title}>Crear cuenta</h1>
        <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
          <label className={styles.label} htmlFor="name">Nombre</label>
          <input
            className={styles.input}
            id="name"
            type="text"
            placeholder="Tu nombre"
            {...register("name")}
            aria-invalid={!!errors.name || undefined}
          />
          {errors.name && <span className={styles.error}>{errors.name.message}</span>}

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
            {isSubmitting ? "Creando..." : "Registrarme"}
          </button>
        </form>
        <p className={styles.meta}>
          ¿Ya tienes cuenta? <Link className={styles.link} href="/login">Inicia sesión</Link>
        </p>
      </section>
      <Toaster />
    </main>
  );
}


