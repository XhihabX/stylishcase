import WorkerDetailClientPage from "./client-page";

export function generateStaticParams() {
  return [{ id: '1' }];
}

export default function WorkerDetailPage() {
  return <WorkerDetailClientPage />;
}
