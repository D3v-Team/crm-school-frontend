/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { AlertTriangle, BookOpen, CheckCircle2, Clock, Phone, Repeat, Search, UserX, XCircle } from "lucide-react";
import Modal from "../../Other/UI/Modal/Modal";
import Loading from "../../Other/UI/Loadings/Loading";
import { Alert } from "../../Other/UI/Alert/Alert";
import { useGetUsersQuery } from "../../../store/services/user.api";
import {
    useDeleteSubstitutionMutation, useGetCandidatesQuery, useGetTeacherDayQuery, useSaveSubstitutionMutation,
} from "../../../store/services/substitution.api";
import { getErrorMessage, getErrorStatus } from "../../../utils/errors";

/* ── Sana yordamchilari (mahalliy vaqt) ── */
const pad = (n) => String(n).padStart(2, "0");
export const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayISO = () => isoDate(new Date());
export const addDays = (iso, days) => { const d = new Date(`${iso}T00:00:00`); d.setDate(d.getDate() + days); return isoDate(d); };
export const fmtTime = (t) => (t ? String(t).slice(0, 5) : "—");
const WEEKDAYS = ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"];
const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentyabr", "oktyabr", "noyabr", "dekabr"];
export const dateLabel = (iso) => { const d = new Date(`${iso}T00:00:00`); return `${d.getDate()}-${MONTHS[d.getMonth()]}, ${WEEKDAYS[d.getDay()]}`; };
export const shortDate = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "—");

const box = { display: "inline-flex", alignItems: "center", gap: 5, fontSize: "0.74rem", fontWeight: 700, padding: "3px 10px", borderRadius: 99, whiteSpace: "nowrap" };

/* Holat belgisi: yashil — zamena, qizil — dars o'tilmaydi */
export function SubstitutionBadge({ substitution }) {
    if (!substitution) return <span style={{ color: "var(--text-muted)", fontSize: "0.78rem" }}>—</span>;
    if (substitution.status === "cancelled") {
        return <span style={{ ...box, background: "var(--danger-soft)", color: "var(--danger)", border: "1px solid var(--danger)" }}><XCircle size={12} /> Dars o&apos;tilmaydi</span>;
    }
    return <span style={{ ...box, background: "var(--success-soft)", color: "var(--success)", border: "1px solid var(--success)" }}><Repeat size={12} /> Zamena: {substitution.substitute_teacher?.full_name || "—"}</span>;
}

const lessonTitle = (lesson) => `${lesson?.group?.name || "—"} · ${lesson?.subject?.name || "Fan belgilanmagan"} · ${fmtTime(lesson?.start_time)}–${fmtTime(lesson?.end_time)}`;

/* ── O'rinbosar tanlash (aqlli taklif) ── */
export function CandidatesModal({ lesson, date, onClose, onSaved }) {
    const gsid = lesson.group_schedule_id;
    const { data, isFetching, error, refetch } = useGetCandidatesQuery({ group_schedule_id: gsid, date }, { refetchOnMountOrArgChange: true });
    const info = data?.data;
    const current = info?.substitution || lesson.substitution || null;
    const candidates = info?.candidates || [];
    const [selected, setSelected] = useState(current?.substitute_teacher?.id || "");
    const [comment, setComment] = useState(current?.comment || "");
    const [search, setSearch] = useState("");
    const [formError, setFormError] = useState("");
    const [save, { isLoading: saving }] = useSaveSubstitutionMutation();

    useEffect(() => { if (current?.substitute_teacher?.id) setSelected((s) => s || current.substitute_teacher.id); }, [current?.substitute_teacher?.id]);

    const visible = candidates.filter((c) => !search.trim() || c.full_name?.toLowerCase().includes(search.trim().toLowerCase()));
    // Hozirgi o'rinbosar ro'yxatda bo'lmasligi mumkin (u shu darsning o'zida band) — tanlovni saqlaymiz
    const showCurrent = current?.substitute_teacher && !candidates.some((c) => c.id === current.substitute_teacher.id);

    const submit = async (substituteId) => {
        setFormError("");
        try {
            const response = await save({ group_schedule_id: gsid, date, substitute_teacher_id: substituteId, comment: comment.trim() || undefined }).unwrap();
            Alert(response?.message || (substituteId ? "Zamena tayinlandi" : "Dars o'tilmaydi deb belgilandi"), "success");
            onSaved?.();
            onClose();
        } catch (requestError) {
            const message = getErrorMessage(requestError, "Saqlab bo'lmadi");
            setFormError(message);
            // O'qituvchi bu orada band bo'lib qolgan bo'lishi mumkin — ro'yxatni yangilaymiz
            if (getErrorStatus(requestError) === 400 && /band|kelmagan/i.test(message)) { setSelected(""); refetch(); }
        }
    };

    return (
        <Modal open onClose={() => !saving && onClose()} title="O'rinbosar tanlash" size="md">
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                    <div style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: "0.95rem" }}>{lessonTitle(info?.lesson || lesson)}</div>
                    <div style={{ marginTop: 3 }}>{dateLabel(date)}{lesson.teacher?.full_name ? ` · O'qituvchi: ${lesson.teacher.full_name}` : ""}</div>
                    {current && <div style={{ marginTop: 6 }}><SubstitutionBadge substitution={current} /></div>}
                </div>

                <div className="search-input-wrap" style={{ maxWidth: "100%", flex: "none" }}>
                    <Search className="search-icon" size={16} />
                    <input className="search-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="O'qituvchi ismi..." />
                </div>

                {isFetching && !info ? <Loading /> : error ? (
                    <div role="alert" style={{ color: "var(--danger)", fontSize: "0.82rem" }}>{getErrorMessage(error, "Nomzodlarni yuklab bo'lmadi")}</div>
                ) : (
                    <div className="sub-candidates" role="radiogroup" aria-label="Bo'sh o'qituvchilar">
                        {showCurrent && (
                            <label className={`sub-candidate${selected === current.substitute_teacher.id ? " is-selected" : ""}`}>
                                <input type="radio" name="substitute" checked={selected === current.substitute_teacher.id} onChange={() => setSelected(current.substitute_teacher.id)} />
                                <span className="sub-candidate-main"><strong>{current.substitute_teacher.full_name}</strong><small>Hozirgi o&apos;rinbosar</small></span>
                            </label>
                        )}
                        {visible.map((c) => (
                            <label key={c.id} className={`sub-candidate${selected === c.id ? " is-selected" : ""}`}>
                                <input type="radio" name="substitute" checked={selected === c.id} onChange={() => setSelected(c.id)} />
                                <span className="sub-candidate-main">
                                    <strong>{c.full_name}</strong>
                                    <small>{c.phone ? <><Phone size={11} /> {c.phone}</> : null}</small>
                                </span>
                                {c.teaches_subject && <span className="sub-tag is-subject"><BookOpen size={11} /> Shu fan o&apos;qituvchisi</span>}
                                <span className="sub-tag"><Clock size={11} /> Bugun {c.lessons_today ?? 0} ta dars</span>
                            </label>
                        ))}
                        {!visible.length && !showCurrent && (
                            <div style={{ textAlign: "center", padding: "18px 0", color: "var(--text-muted)", fontSize: "0.85rem" }}>
                                {candidates.length ? "Bu ism bo'yicha topilmadi" : "Shu vaqtda bo'sh o'qituvchi yo'q"}
                            </div>
                        )}
                    </div>
                )}

                <label style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                    Izoh (ixtiyoriy)
                    <textarea className="search-input" style={{ paddingLeft: 14, marginTop: 4, height: 64, resize: "vertical" }} maxLength={500}
                        value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Masalan: kasal" />
                </label>
                {formError && <div role="alert" style={{ color: "var(--danger)", fontSize: "0.82rem", whiteSpace: "pre-line" }}>{formError}</div>}
            </div>
            <div className="modal-footer" style={{ flexWrap: "wrap" }}>
                <button type="button" className="btn-delete" style={{ marginRight: "auto" }} disabled={saving} onClick={() => submit(null)}>
                    <XCircle size={14} /> Dars o&apos;tilmaydi
                </button>
                <button type="button" className="btn-cancel" onClick={onClose} disabled={saving}>Bekor qilish</button>
                <button type="button" className="btn-submit" disabled={saving || !selected} onClick={() => submit(selected)}>
                    <CheckCircle2 size={14} /> {saving ? "Saqlanmoqda..." : "Saqlash"}
                </button>
            </div>
        </Modal>
    );
}

/* ── Zamenani bekor qilish (tasdiqlash) ── */
export function CancelSubstitutionModal({ substitution, onClose, onDone }) {
    const [remove, { isLoading }] = useDeleteSubstitutionMutation();
    const confirm = async () => {
        try {
            const response = await remove(substitution.id).unwrap();
            Alert(response?.message || "Zamena bekor qilindi", "success");
            onDone?.();
            onClose();
        } catch (requestError) {
            Alert(getErrorMessage(requestError), "error");
        }
    };
    return (
        <Modal open onClose={() => !isLoading && onClose()} title="Zamenani bekor qilish" size="sm">
            <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <AlertTriangle size={20} style={{ color: "var(--warning)", flexShrink: 0 }} />
                <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--text-primary)" }}>
                    {lessonTitle(substitution.lesson)}, {shortDate(substitution.date)}. Zamena bekor qilinadi va dars yana {substitution.original_teacher?.full_name || "asosiy o'qituvchi"}ga qaytadi.
                </p>
            </div>
            <div className="modal-footer">
                <button className="btn-cancel" onClick={onClose} disabled={isLoading}>Yo&apos;q</button>
                <button className="btn-delete" onClick={confirm} disabled={isLoading}>{isLoading ? "Bekor qilinmoqda..." : "Ha, bekor qilish"}</button>
            </div>
        </Modal>
    );
}

/* ── "O'qituvchi kelmadi" oynasi ── */
export function TeacherAbsentModal({ initialDate, onClose }) {
    const [teacherId, setTeacherId] = useState("");
    const [date, setDate] = useState(initialDate || todayISO());
    const [pickLesson, setPickLesson] = useState(null);
    const [cancelSub, setCancelSub] = useState(null);
    const { data: teachersData, isLoading: teachersLoading } = useGetUsersQuery({ role: "teacher", limit: 200 });
    const teachers = teachersData?.data?.records || [];
    const { data, isFetching, error } = useGetTeacherDayQuery({ teacher_id: teacherId, date }, { skip: !teacherId || !date });
    const day = data?.data;
    const lessons = day?.lessons || [];
    const teacherName = teachers.find((t) => t.id === teacherId)?.full_name;

    return (
        <>
            <Modal open onClose={onClose} title="O'qituvchi kelmadi" size="md">
                <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 170px", gap: 10 }} className="sub-absent-form">
                    <label style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                        O&apos;qituvchi
                        <select className="search-select" style={{ width: "100%", marginTop: 4 }} value={teacherId} onChange={(e) => setTeacherId(e.target.value)} disabled={teachersLoading}>
                            <option value="">{teachersLoading ? "Yuklanmoqda..." : "O'qituvchini tanlang"}</option>
                            {teachers.map((t) => <option key={t.id} value={t.id}>{t.full_name}</option>)}
                        </select>
                    </label>
                    <label style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                        Sana
                        <input type="date" className="search-input" style={{ paddingLeft: 12, marginTop: 4 }} value={date} onChange={(e) => setDate(e.target.value)} />
                    </label>
                </div>

                <div style={{ marginTop: 14 }}>
                    {!teacherId ? (
                        <div className="sub-empty"><UserX size={28} /> O&apos;qituvchini tanlang — uning shu kundagi darslari chiqadi</div>
                    ) : isFetching && !day ? <Loading /> : error ? (
                        <div role="alert" style={{ color: "var(--danger)", fontSize: "0.82rem" }}>{getErrorMessage(error, "Darslarni yuklab bo'lmadi")}</div>
                    ) : !lessons.length ? (
                        <div className="sub-empty">{teacherName} {dateLabel(date)} kuni darsi yo&apos;q</div>
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>{teacherName}: {dateLabel(date)} — {lessons.length} ta dars</div>
                            {lessons.map((lesson) => (
                                <div key={lesson.group_schedule_id} className="sub-lesson-row">
                                    <div className="sub-lesson-time">{fmtTime(lesson.start_time)}<small>{fmtTime(lesson.end_time)}</small></div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ fontWeight: 700, color: "var(--text-primary)" }}>{lesson.group?.name || "—"}</div>
                                        <div style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>{lesson.subject?.name || "Fan belgilanmagan"}</div>
                                        {lesson.substitution && <div style={{ marginTop: 5 }}><SubstitutionBadge substitution={lesson.substitution} /></div>}
                                    </div>
                                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}>
                                        {lesson.substitution ? (
                                            <>
                                                <button className="btn-cancel" onClick={() => setPickLesson({ ...lesson, teacher: { id: teacherId, full_name: teacherName } })}>O&apos;zgartirish</button>
                                                <button className="btn-delete" onClick={() => setCancelSub({ ...lesson.substitution, lesson })}>Bekor qilish</button>
                                            </>
                                        ) : (
                                            <button className="btn-submit" onClick={() => setPickLesson({ ...lesson, teacher: { id: teacherId, full_name: teacherName } })}>
                                                <Repeat size={14} /> O&apos;rinbosar tanlash
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                <div className="modal-footer"><button className="btn-cancel" onClick={onClose}>Yopish</button></div>
            </Modal>
            {pickLesson && <CandidatesModal lesson={pickLesson} date={date} onClose={() => setPickLesson(null)} />}
            {cancelSub && <CancelSubstitutionModal substitution={cancelSub} onClose={() => setCancelSub(null)} />}
        </>
    );
}
