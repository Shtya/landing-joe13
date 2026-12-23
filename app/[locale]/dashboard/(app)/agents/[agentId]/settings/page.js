import Agent from '@/components/dashboard/Agent';

export default function Page({ params }) {
  return <Agent locale={params.locale} />;
}
