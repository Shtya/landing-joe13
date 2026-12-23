import WhatsAppScreen from '@/components/whatsapp/joe13/WhatsAppScreen';

// As So7baFit's WhatsApp page (app/[locale]/dashboard/whatsapp/page.jsx).
export const viewport = {
  themeColor: '#ffffff',
  colorScheme: 'light dark',
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
};

export const metadata = {
  title: 'WhatsApp | JOE13',
  appleWebApp: { capable: true, title: 'WhatsApp', statusBarStyle: 'default' },
  // No `icons` here: WhatsAppTabIcon shows the WhatsApp icon while the screen is open and puts
  // JOE13's back on leaving (page-level icon links would stay behind after client navigation).
};

export default function WhatsAppPage({ params }) {
  return <WhatsAppScreen locale={params.locale} />;
}
