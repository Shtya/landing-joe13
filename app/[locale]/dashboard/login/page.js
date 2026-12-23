import Login from '@/components/dashboard/Login';

export default function Page({ params }) {
  return <Login locale={params.locale} />;
}
