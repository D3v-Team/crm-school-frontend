import { useSelector } from 'react-redux';

export const ROLES = {
    DEV:         'dev',
    SUPER_ADMIN: 'super_admin',
    ADMIN:       'admin',
    ZAVUCH:      'zavuch',
    TEACHER:     'teacher',
    HR:          'hr',
    CASHIER:     'cashier',
    USER:        'user',
    PARENT:      'parent',
};

export const ROLE_LABELS = {
    dev: 'Developer',
    super_admin: 'Super Admin',
    admin: 'Admin',
    zavuch: 'Zavuch',
    teacher: "O'qituvchi",
    hr: 'HR',
    cashier: 'Kassir',
    parent: 'Ota-ona',
};
/* Ro'yxatlarda to'liq nomi (TZ: zavuch roli) */
export const ROLE_FULL_LABELS = {
    ...ROLE_LABELS,
    zavuch: "Zavuch (o'quv ishlari bo'yicha direktor o'rinbosari)",
};
export const roleLabel = (role) => ROLE_LABELS[role] || role || 'Foydalanuvchi';

const { SUPER_ADMIN, ADMIN, ZAVUCH, CASHIER } = ROLES;

/**
 * Kim nima qila oladi — backend ruxsatlari bilan bir xil.
 * Komponentlarda `role === 'admin'` o'rniga shu jadvaldan foydalaning: yangi rol qo'shilganda
 * faqat shu yer o'zgaradi va yopiq tugmalar (backend 403) ko'rinib qolmaydi.
 */
const CAPABILITIES = {
    // Guruh yaratish/tahrirlash/o'chirish, o'quvchi qo'shish/chiqarish
    manageGroups:        [SUPER_ADMIN, ADMIN, ZAVUCH],
    // Dars jadvalini qo'shish/o'zgartirish/o'chirish
    manageSchedule:      [SUPER_ADMIN, ADMIN, ZAVUCH],
    // O'quvchini guruhga biriktirish/chiqarish (o'quvchi tomonidan)
    assignStudentGroup:  [SUPER_ADMIN, ADMIN, ZAVUCH],
    // O'quvchi yaratish/tahrirlash/arxivlash/o'chirish
    manageStudents:      [SUPER_ADMIN, ADMIN],
    // Foydalanuvchi (o'qituvchi, xodim...) yaratish/tahrirlash/o'chirish, parol
    manageUsers:         [SUPER_ADMIN, ADMIN],
    // Face ID qo'shish/o'chirish
    faceId:              [SUPER_ADMIN, ADMIN],
    // Ota-ona biriktirish/uzish, ota-ona profili
    manageParents:       [SUPER_ADMIN, ADMIN],
    // To'lovlar, qarzdorlik
    payments:            [SUPER_ADMIN, ADMIN, CASHIER],
    // Zamena (dars almashtirish)
    substitution:        [SUPER_ADMIN, ADMIN, ZAVUCH],
    // Kirdi-chiqdi: qo'lda belgilash va Excel (o'quvchi va xodim)
    attendanceAdmin:     [SUPER_ADMIN, ADMIN, ZAVUCH],
    // Fanlar va o'qituvchi–fan
    manageSubjects:      [SUPER_ADMIN, ADMIN, ZAVUCH],
};

export const can = (role, capability) => Boolean(CAPABILITIES[capability]?.includes(role));

/* Komponent ichida: const canManage = useCan('manageGroups'); */
export const useCan = (capability) => can(useSelector((state) => state.auth?.role), capability);
