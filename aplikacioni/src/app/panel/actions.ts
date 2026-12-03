"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { krijoProduktin, ndryshoStokun } from "@/lib/lejet";

export async function shtoProduktNeKatalog(formData: FormData) {
  const emri = formData.get("emri");
  const kategoria = formData.get("kategoria");
  const pershkrimi = formData.get("pershkrimi");
  const cmimi = formData.get("cmimi");
  const sasiaStoqit = formData.get("sasiaStoqit");
  const fotoUrl = formData.get("fotoUrl");

  if (
    typeof emri !== "string" ||
    typeof kategoria !== "string" ||
    typeof pershkrimi !== "string" ||
    typeof cmimi !== "string" ||
    typeof sasiaStoqit !== "string" ||
    typeof fotoUrl !== "string"
  ) {
    redirect("/panel?m=produkt_fushe");
  }

  let rezultati: string;
  try {
    rezultati = await krijoProduktin({ emri, kategoria, pershkrimi, cmimi, sasiaStoqit, fotoUrl });
  } catch (error) {
    console.error("Failed to add a product to the catalog:", error);
    rezultati = "produkt_databaza";
  }

  if (rezultati === "shtuar") {
    revalidatePath("/");
    revalidatePath("/panel");
    redirect("/panel?m=produkt_shtuar");
  }

  redirect(`/panel?m=produkt_${rezultati}`);
}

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
