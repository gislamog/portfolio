/** Image loading priority as an attribute spread: <img {...fetchPriority('high')} />.
    React 18 does not know the camelCase fetchPriority prop and warns about it,
    so this sets the lowercase HTML attribute that browsers read. */
export const fetchPriority = (priority: 'high' | 'low' | 'auto') => ({ fetchpriority: priority }) as object;
