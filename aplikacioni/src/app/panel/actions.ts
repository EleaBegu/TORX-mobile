"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ndryshoStokun } from "@/lib/lejet";

export async function ruajStokun(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const sasia = String(formData.get("sasia") ?? "");
  let rezultati: string;

  try {
    rezultati = await ndryshoStokun(id, sasia);
  } catch (error) {
    console.error("Failed to update product stock:", error);
    rezultati = "databaza";
  }

  if (rezultati === "ruajtur") {
    revalidatePath("/");
    revalidatePath(`/produkt/${id}`);
  }

  redirect(`/panel?m=${rezultati}`);
}
