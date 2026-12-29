import type { RequestContext } from '@mastra/core/request-context';
import type { Role } from './services/shop';

// The server sets the role after login. No role means the fewest rights.
export function roleOf(requestContext?: RequestContext): Role {
  const role = requestContext?.get('role');
  return role === 'manager' || role === 'support' ? role : 'viewer';
}
