import { useMemo, useState } from "react";
import { CalendarClock, ChevronLeft, ChevronRight, Layers, Repeat, UserX, XCircle, BookOpen } from "lucide-react";
import Loading from "../../Other/UI/Loadings/Loading";
import { useGetDayScheduleQuery } from "../../../store/services/substitution.api";
import { getErrorMessage } from "../../../utils/errors";
import { CandidatesModal, SubstitutionBadge, TeacherAbsentModal, addDays, dateLabel, fmtTime, todayISO } from "./shared";

function Kpi({ icon: Icon, label, value, color }) {
    return (
        <div className="sub-kpi" style={{ borderColor: `${color}55` }}>
            <span className="sub-kpi-icon" style={{ background: `${color}1f`, color }}><Icon size={18} /></span>
            <div><strong>{value}</strong><span>{label}</span></div>
        </div>
    );
}

/**
 * "Kunlik jadval": maktabning tanlangan kundagi barcha darslari sinflar bo'yicha, zamenalar bilan.
 */
export default function DaySchedule() {
    const [date, setDate] = useState(todayISO());
    const [absentOpen, setAbsentOpen] = useState(false);
    const [pickLesson, setPickLesson] = useState(null);
    const { data, isLoading, isFetching, error } = useGetDayScheduleQuery(date);
    const day = data?.data;
    const summary = day?.summary || { lessons: 0, substituted: 0, cancelled: 0 };

    // Sinflar (guruhlar) bo'yicha guruhlash, ichida vaqt bo'yicha
    const groups = useMemo(() => {
        const map = new Map();
        (day?.lessons || []).forEach((lesson) => {
            const key = lesson.group?.id || "none";
            if (!map.has(key)) map.set(key, { group: lesson.group, lessons: [] });
            map.get(key).lessons.push(lesson);
        });
        return [...map.values()]
            .map((g) => ({ ...g, lessons: g.lessons.sort((a, b) => String(a.start_time).localeCompare(String(b.start_time))) }))
            .sort((a, b) => String(a.group?.name || "").localeCompare(String(b.group?.name || ""), "uz", { numeric: true }));
    }, [day]);

    return (
        <div>
            <div className="page-header">
                <div className="page-title"><span className="page-title-icon"><CalendarClock size={18} /></span>Kunlik jadval</div>
                <button className="btn-create" onClick={() => setAbsentOpen(true)}><UserX size={15} /> O&apos;qituvchi kelmadi</button>
            </div>

            <div className="sub-date-bar">
                <button type="button" aria-label="Oldingi kun" onClick={() => setDate(addDays(date, -1))}><ChevronLeft size={18} /></button>
                <input type="date" className="search-input" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} aria-label="Sana" />
                <button type="button" aria-label="Keyingi kun" onClick={() => setDate(addDays(date, 1))}><ChevronRight size={18} /></button>
                <span className="sub-date-label">{dateLabel(date)}{date === todayISO() ? " · Bugun" : ""}</span>
                {date !== todayISO() && <button type="button" className="btn-cancel" onClick={() => setDate(todayISO())}>Bugun</button>}
            </div>

            <div className="sub-kpis">
                <Kpi icon={BookOpen} label="Darslar" value={summary.lessons} color="#6366f1" />
                <Kpi icon={Repeat} label="Zamenalar" value={summary.substituted} color="#10b981" />
                <Kpi icon={XCircle} label="O'tilmaydigan darslar" value={summary.cancelled} color="#ef4444" />
            </div>

            {isLoading ? <Loading /> : error ? (
                <div role="alert" style={{ color: "var(--danger)", padding: 12, background: "var(--danger-soft)", borderRadius: 10 }}>{getErrorMessage(error, "Jadvalni yuklab bo'lmadi")}</div>
            ) : !groups.length ? (
                <div className="sub-empty" style={{ padding: "48px 0" }}>{day?.day_of_week ? "Bu kunda dars yo'q" : "Yakshanba — dars yo'q"}</div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 14, opacity: isFetching ? 0.6 : 1, transition: "opacity .15s" }}>
                    {groups.map(({ group, lessons }) => (
                        <section key={group?.id || "none"} className="sub-group">
                            <header><Layers size={15} /> {group?.name || "—"} <span>{lessons.length} ta dars</span></header>
                            <div className="data-table-wrap">
                                <table className="data-table">
                                    <thead><tr><th>Vaqt</th><th>Fan</th><th>O&apos;qituvchi</th><th>Holat</th><th>Amal</th></tr></thead>
                                    <tbody>
                                        {lessons.map((lesson) => (
                                            <tr key={lesson.group_schedule_id}>
                                                <td style={{ fontWeight: 700, whiteSpace: "nowrap" }}>{fmtTime(lesson.start_time)}–{fmtTime(lesson.end_time)}</td>
                                                <td>{lesson.subject?.name || "Fan belgilanmagan"}</td>
                                                <td>{lesson.teacher?.full_name || "—"}</td>
                                                <td><SubstitutionBadge substitution={lesson.substitution} /></td>
                                                <td><button className="btn-cancel" onClick={() => setPickLesson(lesson)}><Repeat size={13} /> Zamena</button></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    ))}
                </div>
            )}

            {absentOpen && <TeacherAbsentModal initialDate={date} onClose={() => setAbsentOpen(false)} />}
            {pickLesson && <CandidatesModal lesson={pickLesson} date={date} onClose={() => setPickLesson(null)} />}
        </div>
    );
}
