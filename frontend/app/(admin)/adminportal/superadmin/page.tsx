import { redirect } from 'next/navigation';

export default function SuperAdminRoot() {
  redirect('/adminportal/superadmin/dashboard');
}
