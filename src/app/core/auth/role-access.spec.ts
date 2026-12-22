import { Route } from '@angular/router';
import { routes } from '../../app.routes';
import { NAV_SECTIONS } from '../../shared/sidebar/nav';

/**
 * Har system role (IdentitySeeder + live DB, 2026-12-22) kya dekhta hai: sidebar links aur route guards.
 * Role ki permissions badlein to yahan bhi badlein, warna ye test batayega ke kis role ko naya link mila / chhina.
 */
const ROLES: Record<string, readonly string[]> = {
  employee: ['dashboard.view', 'leaves.apply', 'leaves.view.own', 'payroll.view.own'],
  lineManager: ['dashboard.view', 'employees.view', 'leaves.apply', 'leaves.approve', 'leaves.view.all', 'leaves.view.own', 'payroll.view.own'],
  hrManager: ['dashboard.view', 'employees.create', 'employees.delete', 'employees.edit', 'employees.view', 'leaves.apply', 'leaves.approve',
    'leaves.view.all', 'leaves.view.own', 'payroll.approve', 'payroll.run', 'payroll.view.all', 'payroll.view.own', 'settings.view',
    // sql/roles/27 (ali chose 2026-12-22): seed ke mutabiq baad mein aaye codes bhi
    'safety.manage', 'reports.build', 'letters.issue', 'ai.use', 'ai.insights', 'ai.screening'],
  // Payroll approver jaisa custom role: sirf approve, view.all nahi
  payrollApprover: ['dashboard.view', 'payroll.approve']
};

/** PermissionService.hasAny jaisa: koi ek bhi ho to true */
const allowed = (granted: readonly string[], required: unknown): boolean => {
  if (!required || (Array.isArray(required) && required.length === 0)) return true;
  const list = typeof required === 'string' ? [required] : (required as string[]);
  return list.some(p => granted.includes(p));
};

const visibleNav = (granted: readonly string[]): string[] =>
  NAV_SECTIONS.flatMap(s => s.items).filter(i => allowed(granted, i.permission)).map(i => i.route);

/** /app/... URL tak pohanchne ke liye raste ke har guard wale route ki permission chahiye */
const canOpen = (granted: readonly string[], url: string): boolean => {
  const parts = url.replace(/^\//, '').split('/');
  const walk = (list: Route[] | undefined, rest: string[]): boolean | null => {
    for (const r of list ?? []) {
      const seg = (r.path ?? '').split('/').filter(Boolean);
      if (seg.length > rest.length || seg.some((s, i) => !s.startsWith(':') && s !== rest[i])) continue;
      if (seg.length === 0 && rest.length > 0 && !r.children) continue;
      const ok = !r.canActivate || allowed(granted, r.data?.['permission']);
      const left = rest.slice(seg.length);
      if (left.length === 0 && (!r.children || r.component || r.loadComponent)) return ok;
      const inner = walk(r.children, left);
      if (inner !== null) return ok && inner;
    }
    return null;
  };
  return walk(routes, parts) === true;
};

describe('role access (sidebar + route guards)', () => {
  it('Employee sees only self-service and open pages', () => {
    const nav = visibleNav(ROLES['employee']);
    expect(nav).toContain('/app/dashboard');
    expect(nav).toContain('/app/leaves');
    expect(nav).toContain('/app/payroll/loans');
    for (const hidden of ['/app/employees', '/app/organization', '/app/bulk-import', '/app/payroll/runs', '/app/payroll/salaries',
      '/app/admin/users', '/app/admin/roles', '/app/reports', '/app/reports/builder', '/app/compliance/audit', '/app/ai']) {
      expect(nav).not.toContain(hidden);
    }
    expect(canOpen(ROLES['employee'], 'app/employees')).toBe(false);
    expect(canOpen(ROLES['employee'], 'app/payroll/runs')).toBe(false);
    expect(canOpen(ROLES['employee'], 'app/me/payslips')).toBe(true);
  });

  it('Line Manager sees the directory and reports but no payroll or setup', () => {
    const nav = visibleNav(ROLES['lineManager']);
    expect(nav).toEqual(expect.arrayContaining(['/app/employees', '/app/organization', '/app/leaves', '/app/reports']));
    for (const hidden of ['/app/bulk-import', '/app/payroll/runs', '/app/payroll/salaries', '/app/payroll/setup',
      '/app/leave-setup', '/app/attendance-setup', '/app/admin/users', '/app/compliance/audit']) {
      expect(nav).not.toContain(hidden);
    }
    expect(canOpen(ROLES['lineManager'], 'app/employees/123')).toBe(true);
    expect(canOpen(ROLES['lineManager'], 'app/payroll/salaries')).toBe(false);
  });

  it('HR Manager gets people, payroll, report builder and AI, not users/roles/leave+attendance setup', () => {
    const nav = visibleNav(ROLES['hrManager']);
    expect(nav).toEqual(expect.arrayContaining(['/app/employees', '/app/bulk-import', '/app/payroll/runs',
      '/app/payroll/salaries', '/app/payroll/structure', '/app/payroll/setup', '/app/compliance/audit', '/app/admin/company',
      '/app/reports/builder', '/app/ai']));
    expect(canOpen(ROLES['hrManager'], 'app/reports/builder/template/x')).toBe(true);
    for (const hidden of ['/app/admin/users', '/app/admin/roles', '/app/leave-setup', '/app/attendance-setup']) {
      expect(nav).not.toContain(hidden);
    }
  });

  it('payroll approver (approve only) can reach runs but not the setup forms', () => {
    const nav = visibleNav(ROLES['payrollApprover']);
    expect(nav).toContain('/app/payroll/runs');
    expect(nav).not.toContain('/app/payroll/setup');
    expect(canOpen(ROLES['payrollApprover'], 'app/payroll/runs/abc')).toBe(true);
    expect(canOpen(ROLES['payrollApprover'], 'app/payroll/setup')).toBe(false);
    expect(canOpen(ROLES['payrollApprover'], 'app/payroll/structure')).toBe(false);
  });
});
