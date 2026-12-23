'use client';
// Copied from So7baFit frontend/src/components/molecules/SidebarChromeContext.jsx for JOE13 (see WHATSAPP_PORT.md).

import { createContext, useContext } from 'react';

const SidebarChromeContext = createContext({
	focusMode: false,
	setFocusMode: () => {},
	hideEdgeDock: false,
	openSidebar: () => {},
});

export function SidebarChromeProvider({ value, children }) {
	return (
		<SidebarChromeContext.Provider value={value}>
			{children}
		</SidebarChromeContext.Provider>
	);
}

export function useSidebarChrome() {
	return useContext(SidebarChromeContext);
}
