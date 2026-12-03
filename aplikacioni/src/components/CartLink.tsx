"use client";

import Link from "next/link";
import { useShporta } from "@/components/CartProvider";
import styles from "./CartLink.module.css";

export default function CartLink() {
  const { artikujt } = useShporta();
  const numer = artikujt.reduce((total, item) => total + item.sasia, 0);

  return (
    <Link className={styles.link} href="/shporta" aria-label={`Hap shportën, ${numer} artikuj`}>
      <span aria-hidden="true">▣</span>
      Shporta
      <span className={styles.count}>{numer}</span>
    </Link>
  );
}
