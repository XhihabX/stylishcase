import ClientPage from "./client-page";

export function generateStaticParams() {
  return Array.from({ length: 200 }, (_, i) => ({ id: String(i + 1) }));
}

export default function Page() {
  return <ClientPage />;
}
