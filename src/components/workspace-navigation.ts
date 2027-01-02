import {
  appRoutes,
  isTopicStudyMode,
  parsePracticeRoundCount,
  reviewModes,
} from '@/lib/app-config';

export type SiteSection = 'home' | 'library' | 'practice' | 'review';

const libraryDetailPaths = [appRoutes.learn, appRoutes.words];

function hasDetailId(path: string, parent: string) {
  const prefix = `${parent}/`;
  const id = path.slice(prefix.length);
  return path.startsWith(prefix) && id.length > 0 && !id.includes('/');
}

export function getWorkspaceSection(pathname: string): SiteSection | undefined {
  const path = pathname.replace(/\/$/, '');
  if (!path) return 'home';
  if (
    path === appRoutes.library ||
    libraryDetailPaths.some((parent) => hasDetailId(path, parent))
  )
    return 'library';
  if (path === appRoutes.practice) return 'practice';
  if (path === appRoutes.review) return 'review';
}

export function getWorkspaceDestination(target: URL): SiteSection | undefined {
  const section = getWorkspaceSection(target.pathname);
  const query = target.searchParams;
  const mode = query.get('mode');

  if (
    target.pathname.startsWith(`${appRoutes.learn}/`) &&
    isTopicStudyMode(mode)
  )
    return;
  if (target.pathname.startsWith(`${appRoutes.words}/`) && mode === 'quiz')
    return;
  if (
    section === 'review' &&
    reviewModes.some((candidate) => candidate === mode)
  )
    return;
  if (section === 'practice') {
    if (
      query.has('first') ||
      query.has('second') ||
      (query.has('scope') &&
        parsePracticeRoundCount(query.get('count')) !== undefined)
    )
      return;
  }

  return section;
}
