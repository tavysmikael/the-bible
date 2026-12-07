import Constants from 'expo-constants';
import { createApiClient, type BibleApiClient } from '../../api/client';
import { resolveApiUrl } from '../../config/api-url';
import { HomeScreen } from '../../features/home/home-screen';

let client: BibleApiClient | null = null;
try {
  const url = resolveApiUrl(
    process.env.EXPO_PUBLIC_API_URL,
    Constants.expoConfig?.hostUri,
    __DEV__,
  );
  client = createApiClient(url);
} catch {
  // A configuration error gets its own localized screen state instead of a crash.
}

export default function HomeRoute() {
  return <HomeScreen client={client} />;
}
