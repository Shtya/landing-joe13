import NewCampaign from '@/components/dashboard/whatsapp/NewCampaign';

// ?template= starts from a ready message, ?from= from an earlier campaign, ?account= from a number,
// and ?official= from one of its approved templates (Meta).
export default function Page({ params, searchParams }) {
  return <NewCampaign locale={params.locale} template={searchParams.template} from={searchParams.from} wanted={searchParams.account} official={searchParams.official} />;
}
