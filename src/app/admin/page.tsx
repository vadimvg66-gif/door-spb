import type { Metadata } from "next";
import { AdminView } from "@/components/admin-view";
import { getAllProducts } from "@/lib/doors/catalog-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Админка — ДВЕРИ СПб",
  description: "Управление товарами и импорт из Excel и JSON.",
};

export default async function AdminPage() {
  const products = await getAllProducts();
  return <AdminView products={products} />;
}
