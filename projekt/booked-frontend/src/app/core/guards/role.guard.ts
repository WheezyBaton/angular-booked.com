import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../services/auth/auth.service';
import { UserRole } from '../../interfaces/user/role';
import { UserDto } from '../../interfaces/user/user-dto';
import { map, of, catchError } from 'rxjs';

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const requiredRoles = route.data['roles'] as UserRole[];

  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/login']);
  }

  const hasRequiredRole = (role: UserRole): boolean => {
    return requiredRoles.includes(role);
  };

  const currentUser = authService.currentUser();
  if (currentUser) {
    if (hasRequiredRole(currentUser.role)) {
      return true;
    }

    return router.createUrlTree(['/']);
  }

  return authService.fetchUser().pipe(
    map((user: UserDto) => {
      if (hasRequiredRole(user.role)) {
        return true;
      }

      return router.createUrlTree(['/']);
    }),
    catchError(() => {
      return of(router.createUrlTree(['/login']));
    }),
  );
};
