import { ROLES } from '../permissions/roles';
import {
    Users, LayoutDashboard, Book, Layers,
    CreditCard, UserCheck, MessageSquare, CalendarDays,
    BookOpen, Building2, TrendingDown, ClipboardCheck, UserCog,
    CalendarClock, Repeat,
} from 'lucide-react';

const { DEV, SUPER_ADMIN, ADMIN, ZAVUCH, TEACHER, HR, CASHIER } = ROLES;

export const SIDEBAR_CONFIG = [
    // ── Developer ────────────────────────────────────────
    {
        label: 'Maktablar',
        path: '/dev/panel',
        icon: Building2,
        roles: [DEV],
    },

    // ── Dashboard (Admin, HR, Cashier) ───────────────────
    // ── Zavuch / admin: kunlik jadval va zamena ─────────
    {
        label: 'Kunlik jadval',
        path: '/zavuch/day',
        icon: CalendarClock,
        roles: [ZAVUCH, ADMIN, SUPER_ADMIN],
    },
    {
        label: 'Zamenalar',
        path: '/substitutions',
        icon: Repeat,
        roles: [ZAVUCH, ADMIN, SUPER_ADMIN],
    },
    {
        label: 'Boshqaruv paneli',
        path: '/dashboard',
        icon: LayoutDashboard,
        roles: [SUPER_ADMIN, ADMIN, ZAVUCH, HR, CASHIER],
    },

    // ── Super Admin ──────────────────────────────────────
    {
        label: 'Foydalanuvchilar',
        path: '/sa/employees',
        icon: Users,
        roles: [SUPER_ADMIN, ADMIN],
    },
    // Tizimga kirmaydigan xodimlar: qorovul, farrosh, oshpaz...
    {
        label: 'Xodimlar',
        path: '/staff',
        icon: UserCog,
        roles: [SUPER_ADMIN, ADMIN, ZAVUCH],
        childPaths: ['/staff/'],
    },

    // ── Admin ────────────────────────────────────────────
    {
        label: 'Ustozlar',
        path: '/ad/teachers',
        icon: Users,
        roles: [ADMIN, ZAVUCH],
        childPaths: ['/teacher/'],
    },
    {
        label: "O'quvchilar",
        path: '/ad/student',
        icon: Users,
        roles: [ADMIN, SUPER_ADMIN, ZAVUCH],
        childPaths: ['/student/'],
    },
    {
        label: 'Ota-onalar',
        path: '/parents',
        icon: UserCheck,
        roles: [ADMIN, SUPER_ADMIN],
        childPaths: ['/parent/'],
    },
    {
        label: 'Fanlar',
        path: '/ad/subjects',
        icon: Book,
        roles: [ADMIN, ZAVUCH],
    },
    {
        label: 'Guruhlar',
        path: '/ad/groups',
        icon: Layers,
        roles: [ADMIN, SUPER_ADMIN, ZAVUCH],
        childPaths: ['/group/'],
    },
    {
        label: 'Testlar',
        path: '/tests',
        icon: ClipboardCheck,
        roles: [ADMIN, SUPER_ADMIN, ZAVUCH],
    },
    {
        label: "To'lovlar tarixi",
        path: '/payments',
        icon: CreditCard,
        roles: [SUPER_ADMIN, ADMIN],
    },
    {
        label: 'Bot xabarnomalar',
        path: '/bot-notify',
        icon: MessageSquare,
        roles: [ADMIN, SUPER_ADMIN],
    },

    // ── Cashier ──────────────────────────────────────────
    {
        label: "O'quvchilar",
        path: '/cashier/students',
        icon: Users,
        roles: [CASHIER],
        childPaths: ['/student/'],
    },
    {
        label: 'Guruhlar',
        path: '/cashier/groups',
        icon: Layers,
        roles: [CASHIER],
        childPaths: ['/group/'],
    },
    {
        label: "To'lovlar tarixi",
        path: '/payments',
        icon: CreditCard,
        roles: [CASHIER],
    },
    {
        label: "To'lov eslatmasi",
        path: '/cashier/payment-reminder',
        icon: MessageSquare,
        roles: [CASHIER],
    },
    {
        label: 'Xarajatlar',
        path: '/cashier/expenses',
        icon: TrendingDown,
        roles: [CASHIER],
    },

    // ── Teacher ──────────────────────────────────────────
    {
        label: 'Dashboard',
        path: '/teacher/dashboard',
        icon: LayoutDashboard,
        roles: [TEACHER],
    },
  
    {
        label: 'Mening zamenalarim',
        path: '/teacher/substitutions',
        icon: Repeat,
        roles: [TEACHER],
    },
    {
        label: 'Dars jadvali',
        path: '/teacher/schedule',
        icon: CalendarDays,
        roles: [TEACHER],
    },
    {
        label: 'Mavzular',
        path: '/teacher/topics',
        icon: BookOpen,
        roles: [TEACHER],
    },
      {
        label: 'Guruhlar',
        path: '/teacher/groups',
        icon: Layers,
        roles: [TEACHER],
        childPaths: ['/group/'],
    },
    {
        label: 'Fanlar',
        path: '/teacher/subjects',
        icon: Book,
        roles: [TEACHER],
    },
    {
        label: 'Testlar',
        path: '/tests',
        icon: ClipboardCheck,
        roles: [TEACHER],
    },

    // ── Parent ───────────────────────────────────────────
    {
        label: 'Bosh sahifa',
        path: '/parent/dashboard',
        icon: LayoutDashboard,
        roles: ['parent'],
    },
    {
        label: "Yo'qlama",
        path: '/parent/attendance',
        icon: CalendarDays,
        roles: ['parent'],
    },
    {
        label: 'Baholar',
        path: '/parent/grades',
        icon: BookOpen,
        roles: ['parent'],
    },
];
