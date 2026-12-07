<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRole
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        abort_unless(
            $user && $user->isUserEligible(),
            403,
            'Your account is not authorized.'
        );

        if (! empty($roles)) {
            abort_unless(
                in_array($user->role?->code, $roles, true),
                403,
                'You do not have permission to perform this action.'
            );
        }

        return $next($request);
    }
}
