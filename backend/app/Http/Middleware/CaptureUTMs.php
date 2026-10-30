<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CaptureUTMs
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Si la URL tiene el parámetro utm_source, guardamos todos en la sesión
        if ($request->has('utm_source')) {
            session([
                'utm_source'   => $request->query('utm_source'),
                'utm_medium'   => $request->query('utm_medium'),
                'utm_campaign' => $request->query('utm_campaign'),
                'utm_term'     => $request->query('utm_term'),
                'utm_content'  => $request->query('utm_content'),
            ]);
        }

        return $next($request);
    }
}