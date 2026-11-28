import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

import { hasCoordinates, type Coordinates } from '../data/coordinates';

const permissionDenied = 'Permissão de localização negada. Você pode autorizá-la nas configurações.';
const timedOut = 'A localização demorou a responder. Tente novamente.';
class LocationUnavailable extends Error {}

export function useDiscoveryLocation() {
  const [location, setLocation] = useState<{ coordinates: Coordinates }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const active = useRef<AbortController | null>(null);

  useEffect(() => () => active.current?.abort(), []);

  async function locate() {
    if (active.current) return;
    const request = new AbortController();
    active.current = request;
    setBusy(true);
    setError('');
    let timer: ReturnType<typeof setTimeout> | undefined;

    try {
      if (!(await Location.hasServicesEnabledAsync())) {
        throw new LocationUnavailable('Ative os serviços de localização para usar esta função.');
      }
      if (request.signal.aborted) return;

      // No navegador, a própria leitura pontual apresenta o pedido de permissão.
      if (Platform.OS !== 'web') {
        const permission = await Location.getForegroundPermissionsAsync();
        if (request.signal.aborted) return;
        if (!permission.granted) throw new LocationUnavailable(permissionDenied);
      }

      const positionOptions = {
        accuracy: Location.Accuracy.Balanced,
        mayShowUserSettingsDialog: false,
        ...(Platform.OS === 'web' && { maximumAge: 0 }),
      };
      const position = await Promise.race([
        Location.getCurrentPositionAsync(positionOptions),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new LocationUnavailable(timedOut)), 15000);
        }),
      ]);
      if (!hasCoordinates(position.coords)) throw new Error();
      if (!request.signal.aborted) {
        const { latitude, longitude } = position.coords;
        setLocation({ coordinates: { latitude, longitude } });
      }
    } catch (failure) {
      if (!request.signal.aborted) {
        const deniedInBrowser = Platform.OS === 'web' && typeof failure === 'object'
          && failure !== null && 'code' in failure && failure.code === 1;
        setLocation(undefined);
        if (failure instanceof LocationUnavailable) setError(failure.message);
        else if (deniedInBrowser) setError(permissionDenied);
        else setError('Não foi possível obter sua localização. Tente novamente.');
      }
    } finally {
      clearTimeout(timer);
      active.current = null;
      if (!request.signal.aborted) setBusy(false);
    }
  }

  return { location, busy, error, locate };
}
