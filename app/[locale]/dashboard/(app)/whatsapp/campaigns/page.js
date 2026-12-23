import Campaigns from '@/components/dashboard/whatsapp/Campaigns';

export default function Page({ params }) {
  return <Campaigns locale={params.locale} />;
}
