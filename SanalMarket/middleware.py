from django.utils.deprecation import MiddlewareMixin


class NoCacheForAuthenticatedMiddleware(MiddlewareMixin):
    """Disable client/proxy caching for authenticated users and auth-related pages."""

    AUTH_PATH_PREFIXES = (
        '/users/login',
        '/users/logout',
        '/users/register',
    )

    def process_response(self, request, response):
        content_type = response.get('Content-Type', '')
        is_html = content_type.startswith('text/html') or 'text/html' in content_type

        if is_html:
            response['Cache-Control'] = 'no-cache, no-store, must-revalidate, max-age=0'
            response['Pragma'] = 'no-cache'
            response['Expires'] = '0'
            response['Vary'] = (response.get('Vary', '') + ', Cookie').strip(', ')

        return response


