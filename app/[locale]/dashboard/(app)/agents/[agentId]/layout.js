import { notFound } from 'next/navigation';
import { AgentProvider } from '@/components/dashboard/AgentContext';
import { managersOnly } from '@/lib/agent/access';
import { loadAgent } from '@/lib/agent/settings';

/** Everything below belongs to one agent: its name and kind come from here. */
export default async function AgentLayout({ children, params: { locale, agentId } }) {
  await managersOnly(locale);
  const agent = /^[0-9a-f-]{36}$/.test(agentId) && (await loadAgent(agentId));
  if (!agent) notFound();
  return (
    <AgentProvider locale={locale} id={agent.id} name={agent.name} type={agent.type.id} delivery={agent.settings.delivery}>
      {children}
    </AgentProvider>
  );
}
