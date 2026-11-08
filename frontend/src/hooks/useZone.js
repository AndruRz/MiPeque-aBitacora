import { useContext } from 'react';
import { ZoneContext } from '../context/zoneContext';

export function useZone() {
  return useContext(ZoneContext);
}
