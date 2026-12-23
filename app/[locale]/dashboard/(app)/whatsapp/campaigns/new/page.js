import NewCampaign from '@/components/dashboard/whatsapp/NewCampaign';

// ?template= starts from a ready message, ?from= from an earlier campaign.
export default function Page({ params, searchParams }) {
  return <NewCampaign locale={params.locale} template={searchParams.template} from={searchParams.from} />;
}
