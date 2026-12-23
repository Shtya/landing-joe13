'use client';
// Copied from So7baFit frontend/src/app/[locale]/dashboard/whatsapp/whatsapp-workspace-client.jsx for JOE13 (see WHATSAPP_PORT.md).

import dynamic from 'next/dynamic';
import { useLocale } from 'next-intl';
import OpeningScreen from '../../../../joe13/OpeningScreen';

const Opening = () => <OpeningScreen locale={useLocale()} />;

/**
 * The workspace depends on the socket, localStorage and IndexedDB, so a server
 * render produces nothing usable; loading it client-only keeps it out of the
 * server bundle and off the hydration path.
 */
const WhatsAppWorkspace = dynamic(() => import('./whatsapp-workspace'), {
	ssr: false,
	loading: Opening,
});

export default WhatsAppWorkspace;
