import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";

export const metadata: Metadata = {
  title: "Корзина — ДВЕРИ СПб",
  description:
    "Межкомнатные двери «Браво» и «Аэлита» с комплектующими и услугами. Оформление заказа, вызов замерщика и доставка.",
};

export default function CartPage() {
  return <CartView />;
}
