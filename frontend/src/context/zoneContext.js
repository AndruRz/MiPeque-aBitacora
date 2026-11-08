import { createContext } from 'react';

export const ZoneContext = createContext({ zone: null, key: 'any', cell: 'any', resolving: false });
