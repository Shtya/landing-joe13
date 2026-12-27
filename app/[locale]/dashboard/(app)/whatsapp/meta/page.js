import Meta from '@/components/dashboard/whatsapp/Meta';

export default function Page({ params, searchParams }) {
  return <Meta locale={params.locale} chosen={searchParams.account} />;
}
