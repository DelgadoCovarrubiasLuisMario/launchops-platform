<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    /**
     * Fail closed: only the listed roles may continue.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if ($user === null || ! $user->hasAnyRole($roles)) {
            return response()->json([
                'message' => 'This action is not authorized for your role.',
            ], Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }
}
