import NewCampaign from '@/components/dashboard/NewCampaign';

export default function Page({ params }) {
  return <NewCampaign locale={params.locale} />;
}
