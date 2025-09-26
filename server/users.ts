"use server";

import db from "@/db/mongoDB";
import { auth } from "@/lib/auth";
import { User, userSchema } from "@/interfaces/users";
import { ObjectId } from "mongodb";

type TResult = {
  success: boolean,
  error: boolean,
  message: string
}

export async function signUp(email: string, password: string, name: string): Promise<TResult> {
  try {
    await auth.api.signUpEmail({
      body: {
        email,
        password,
        name
      }
    })
  } catch (_error) {
    return { error: true, success: false, message: "Error en la creacion de la cuenta, revisa los datos e intenta nuevamente." }
  }
  return { success: true, error: false, message: "Cuenta creada exitosamente" }
}

export async function signIn(email: string, password: string) {
  try {
    const result = await auth.api.signInEmail({
      body: {
        email,
        password
      }
    })
    console.log("Resultado de inicio de sesion", result)
  } catch (_error) {
    console.log(_error)
    throw { error: true, success: false, message: "Error al inciar sesion." }
  }
  return { success: true, error: false, message: "success" }
}

export async function getUser(userId: ObjectId): Promise<User> {
  try {
    const user = await db.collection("user").findOne({ _id: userId });
    if (!user) {
      throw new Error("User not found");
    }
    return userSchema.parse(user);
  } catch (error) {
    console.error(error);
    throw new Error("Error al obtener el usuario");
  }
}