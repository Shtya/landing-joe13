import Kit from '@/components/dashboard/KitPage';

export default function Page({ params }) {
  return <Kit locale={params.locale} />;
}
