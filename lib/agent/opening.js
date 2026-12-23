/** The first sentence of a call, with {name}, {agent} and {company} filled in. */
export const openingLine = (s, name) =>
  s.opening
    .replaceAll('{name}', name || '')
    .replaceAll('{agent}', s.agentName)
    .replaceAll('{company}', s.company || 'الشركة')
    .replace(/\s+([،,.؟])/g, '$1')
    .replace(/\s{2,}/g, ' ');
