import Calls from '@/components/dashboard/Calls';

export default function Page({ params }) {
  return <Calls locale={params.locale} />;
}
