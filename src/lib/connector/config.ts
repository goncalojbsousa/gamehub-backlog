/** Fixed addresses of the connector (docs/nghiep-vu/138). Changing RESOURCE makes everyone connect again. */
import { SITE_URL } from '@/src/lib/site';
import { SCOPES } from './rules';

/** RFC 8414 issuer: the site's origin, without a trailing slash. */
export const ISSUER = SITE_URL;
export const RESOURCE = `${SITE_URL}/api/mcp`;
export const RESOURCE_METADATA = `${SITE_URL}/.well-known/oauth-protected-resource/api/mcp`;

/** The only client. Registration always answers with it and stores nothing. */
export const CLIENT_ID = 'claude';
/** The only address a code is ever sent to (claude.ai web, desktop and mobile). Compared letter by letter. */
export const REDIRECT_URI = 'https://claude.ai/api/mcp/auth_callback';

/** RFC 9728. */
export const protectedResourceMetadata = () => ({
    resource: RESOURCE,
    authorization_servers: [ISSUER],
    scopes_supported: [...SCOPES],
    bearer_methods_supported: ['header'],
    resource_name: 'Game9K',
    resource_documentation: `${SITE_URL}/connect/claude`,
});

/** RFC 8414. No `offline_access`: a refresh token always comes with the access token. */
export const authorizationServerMetadata = () => ({
    issuer: ISSUER,
    authorization_endpoint: `${SITE_URL}/api/oauth/authorize`,
    token_endpoint: `${SITE_URL}/api/oauth/token`,
    registration_endpoint: `${SITE_URL}/api/oauth/register`,
    revocation_endpoint: `${SITE_URL}/api/oauth/revoke`,
    scopes_supported: [...SCOPES],
    response_types_supported: ['code'],
    response_modes_supported: ['query'],
    grant_types_supported: ['authorization_code', 'refresh_token'],
    token_endpoint_auth_methods_supported: ['none'],
    revocation_endpoint_auth_methods_supported: ['none'],
    code_challenge_methods_supported: ['S256'],
    authorization_response_iss_parameter_supported: true,
    service_documentation: `${SITE_URL}/connect/claude`,
});
