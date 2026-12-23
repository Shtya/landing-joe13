import Setup from '@/components/dashboard/Setup';

export default function Page({ params }) {
  return <Setup locale={params.locale} />;
}
