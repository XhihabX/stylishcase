import { Metadata } from "next";
import ClientPage from "./client-page";

export const metadata: Metadata = {
  title: "Add Product | Stylish Case Admin",
  description: "Create a new product in the store",
};

export default function NewProductPage() {
  return <ClientPage />;
}
