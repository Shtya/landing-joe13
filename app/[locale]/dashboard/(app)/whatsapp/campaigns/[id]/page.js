import Campaign from '@/components/dashboard/whatsapp/Campaign';

export default function Page({ params }) {
  return <Campaign locale={params.locale} id={params.id} />;
}
