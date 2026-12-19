import { lazy } from 'react';
import { ROLES } from '../permissions/roles';

const { SUPER_ADMIN, ADMIN, ZAVUCH, TEACHER, HR, CASHIER, DEV } = ROLES;

export const ROUTES = [
    // ── Dashboard ───────────────────────────────────────
    {
        path: '/dashboard',
        component: lazy(() => import('../../Components/Common/SA-Dashboard')),
        roles: [SUPER_ADMIN, ADMIN, ZAVUCH, HR, CASHIER],
    },

    // ── Developer Panel ───────────────────────────────────
    {
        path: '/dev/panel',
        component: lazy(() => import('../../Components/Common/DevPanel')),
        roles: [DEV],
    },

    // ── Super Admin Panel ─────────────────────────────────
    {
        path: '/sa/employees',
        component: lazy(() => import('../../Components/Common/SuperAdminPanel')),
        roles: [SUPER_ADMIN, ADMIN],
    },

    // ── Xodimlar (login qilmaydigan: qorovul, oshpaz...) ──
    {
        path: '/staff',
        component: lazy(() => import('../../Components/Common/Staff')),
        roles: [SUPER_ADMIN, ADMIN, ZAVUCH],
    },
    {
        path: '/staff/:id',
        component: lazy(() => import('../../Components/Common/Staff/StaffProfile')),
        roles: [SUPER_ADMIN, ADMIN, ZAVUCH],
    },

    // ── Super Admin (eski) ───────────────────────────────
    {
        path: '/sa/employee',
        component: lazy(() => import('../../Components/Common/SA-Employee')),
        roles: [SUPER_ADMIN],
    },

    // ── Admin ────────────────────────────────────────────
    {
        path: '/ad/teachers',
        component: lazy(() => import('../../Components/Common/Teacher')),
        roles: [ADMIN, ZAVUCH],
    },
    {
        path: '/ad/student',
        component: lazy(() => import('../../Components/Common/Student')),
        roles: [ADMIN, SUPER_ADMIN, ZAVUCH],
    },
    {
        path: '/ad/subjects',
        component: lazy(() => import('../../Components/Common/Subject')),
        roles: [ADMIN, ZAVUCH],
    },
    {
        path: '/ad/groups',
        component: lazy(() => import('../../Components/Common/Groups')),
        roles: [ADMIN, SUPER_ADMIN, ZAVUCH],
    },
    {
        path: '/parents',
        component: lazy(() => import('../../Components/Common/Parent')),
        roles: [ADMIN, SUPER_ADMIN],
    },
    {
        path: '/payments',
        component: lazy(() => import('../../Components/Common/Payment')),
        roles: [ADMIN, SUPER_ADMIN, CASHIER],
    },
    {
        path: '/bot-notify',
        component: lazy(() => import('../../Components/Common/BotNotify')),
        // Backend bot/notify/* faqat admin va super_admin ga ruxsat beradi
        roles: [ADMIN, SUPER_ADMIN],
    },

    // ── Zamena (dars almashtirish): zavuch, admin, super_admin ──
    {
        path: '/zavuch/day',
        component: lazy(() => import('../../Components/Common/Substitution/DaySchedule')),
        roles: [SUPER_ADMIN, ADMIN, ZAVUCH],
    },
    {
        path: '/substitutions',
        component: lazy(() => import('../../Components/Common/Substitution/SubstitutionList')),
        roles: [SUPER_ADMIN, ADMIN, ZAVUCH],
    },

    // ── Teacher Panel ────────────────────────────────────
    {
        path: '/teacher/dashboard',
        component: lazy(() => import('../../Components/Common/TeacherPanel/TeacherDashboardPage')),
        roles: [TEACHER],
    },
    {
        path: '/teacher/groups',
        component: lazy(() => import('../../Components/Common/TeacherPanel/TeacherGroupsPage')),
        roles: [TEACHER],
    },
    {
        path: '/teacher/substitutions',
        component: lazy(() => import('../../Components/Common/Substitution/MySubstitutions')),
        roles: [TEACHER],
    },
    {
        path: '/teacher/schedule',
        component: lazy(() => import('../../Components/Common/TeacherPanel/TeacherSchedulePage')),
        roles: [TEACHER],
    },
    {
        path: '/teacher/topics',
        component: lazy(() => import('../../Components/Common/TeacherPanel/TeacherTopicsPage')),
        roles: [TEACHER],
    },
    {
        path: '/teacher/subjects',
        component: lazy(() => import('../../Components/Common/TeacherPanel/TeacherSubjectsPage')),
        roles: [TEACHER],
    },
    {
        path: '/tests',
        component: lazy(() => import('../../Components/Common/Tests/TestManager')),
        roles: [SUPER_ADMIN, ADMIN, ZAVUCH, TEACHER],
    },

    // ── Parent Panel ─────────────────────────────────────
    {
        path: '/parent/dashboard',
        component: lazy(() => import('../../Components/Common/ParentPanel/ParentDashboardPage')),
        roles: ['parent'],
    },
    {
        path: '/parent/attendance',
        component: lazy(() => import('../../Components/Common/ParentPanel/ParentAttendancePage')),
        roles: ['parent'],
    },
    {
        path: '/parent/grades',
        component: lazy(() => import('../../Components/Common/ParentPanel/ParentGradesPage')),
        roles: ['parent'],
    },

    // ── Cashier Panel ─────────────────────────────────────
    {
        path: '/cashier/students',
        component: lazy(() => import('../../Components/Common/CashierPanel/CashierStudents')),
        roles: [CASHIER],
    },
    {
        path: '/cashier/groups',
        component: lazy(() => import('../../Components/Common/CashierPanel/CashierGroups')),
        roles: [CASHIER],
    },
    {
        path: '/cashier/payment-reminder',
        component: lazy(() => import('../../Components/Common/CashierPanel/CashierPaymentReminder')),
        roles: [CASHIER],
    },
    {
        path: '/cashier/expenses',
        component: lazy(() => import('../../Components/Common/CashierPanel/CashierExpense')),
        roles: [CASHIER],
    },

    // ── Profile (hammaga) ────────────────────────────────
    {
        path: '/profile',
        component: lazy(() => import('../../Components/Common/Profile')),
        roles: null,
    },

    // ── Detail pages ─────────────────────────────────────
    {
        path: '/teacher/:id',
        component: lazy(() => import('../../Components/Common/TeacherProfile')),
        roles: [ADMIN, ZAVUCH, TEACHER],
    },
    {
        path: '/group/:id',
        component: lazy(() => import('../../Components/Common/GroupProfile')),
        roles: [ADMIN, SUPER_ADMIN, ZAVUCH, TEACHER, CASHIER],
    },
    {
        path: '/student/:id',
        component: lazy(() => import('../../Components/Common/StudentProfile')),
        roles: [ADMIN, SUPER_ADMIN, ZAVUCH, TEACHER, CASHIER],
    },
    {
        path: '/parent/:id',
        component: lazy(() => import('../../Components/Common/ParentProfile')),
        roles: [ADMIN, SUPER_ADMIN],
    },
];
