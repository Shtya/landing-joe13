import Home from '@/components/dashboard/Home';

export default function Page({ params }) {
  return <Home locale={params.locale} />;
}
