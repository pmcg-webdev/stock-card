<?php

namespace App\Http\Middleware;

use App\Models\Role;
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

        $levels = [
            Role::ENCODER => 1,
            Role::VIEWER => 1,
            Role::SUPERVISOR => 2,
            Role::ADMIN => 3,
        ];
        $userRole = $user->role?->code;

        if (!empty($roles)) {
            foreach ($roles as $role) {
                abort_unless(isset($levels[$role]), 403, 'Invalid role requirement.');
            }

            $userLevel = $levels[$userRole] ?? 0;
            $requiredLevel = min(
                array_map(fn ($role) => $levels[$role], $roles)
            );

            abort_unless(
                $userLevel > $requiredLevel                 # Level-above the userRole is included
                    || in_array($userRole, $roles, true),   # If same level role, only accept the called role
                403,
                'You do not have permission to perform this action.'
            );
        }

        return $next($request);
    }
}
