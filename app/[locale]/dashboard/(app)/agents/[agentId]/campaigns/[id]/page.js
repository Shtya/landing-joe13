import Campaign from '@/components/dashboard/Campaign';

export default function Page({ params }) {
  return <Campaign locale={params.locale} id={params.id} />;
}
