interface ResolverOptions {
  basedir: string;
  extensions?: string[];
  defaultResolver: (request: string, options: ResolverOptions) => string;
}
const webOnlyReanimated = new Set([
  'initializers',
  'mutables',
  'mappers',
  'ConfigHelper',
  'UpdateLayoutAnimations',
  'useAnimatedRef',
  'useAnimatedStyle',
  'WorkletEventHandler',
  'JSPropsUpdater',
  'updateProps',
  'util',
  'css/component/AnimatedComponent',
]);
export default function resolve(request: string, options: ResolverOptions): string {
  // O resolver oficial usa includes('react-native-worklets'). No pnpm, peers com
  // esse nome também aparecem no caminho do Reanimated. Comparar o segmento real
  // mantém a resolução web restrita ao Worklets e à lista oficial do Reanimated.
  const directory = options.basedir.replaceAll('\\', '/');
  const inWorklets = directory.includes('/node_modules/react-native-worklets/');
  const inReanimated = directory.includes('/node_modules/react-native-reanimated/');
  const basename = request.split('/').pop() ?? '';
  const reanimatedWeb =
    request.startsWith('.') &&
    inReanimated &&
    [...webOnlyReanimated].some((entry) =>
      entry.includes('/') ? request.endsWith(entry) : entry === basename,
    );
  if (inWorklets || request.startsWith('react-native-worklets') || reanimatedWeb) {
    return options.defaultResolver(request, {
      ...options,
      ...(options.extensions
        ? { extensions: options.extensions.filter((ext) => !ext.includes('native')) }
        : {}),
    });
  }
  return options.defaultResolver(request, options);
}
