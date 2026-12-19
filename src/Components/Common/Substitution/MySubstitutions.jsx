import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import { ClipboardCheck, Repeat, XCircle } from "lucide-react";
import Loading from "../../Other/UI/Loadings/Loading";
import { useGetSubstitutionsQuery } from "../../../store/services/substitution.api";
import { getErrorMessage } from "../../../utils/errors";
import { addDays, dateLabel, fmtTime, todayISO } from "./shared";

/**
 * O'qituvchi: "Mening zamenalarim" — bugundan 7 kun oldinga (backend faqat o'zi qatnashganlarini beradi).
 */
export default function MySubstitutions() {
    const userId = useSelector((s) => s.auth?.userId);
    const today = todayISO();
    const { data, isLoading, error } = useGetSubstitutionsQuery({ date_from: today, date_to: addDays(today, 7) });
    const records = data?.data?.records || [];

    return (
        <div>
            <div className="page-header"><div className="page-title"><span className="page-title-icon"><Repeat size={18} /></span>Mening zamenalarim</div></div>
            {isLoading ? <Loading /> : error ? (
                <div role="alert" style={{ color: "var(--danger)", padding: 12, background: "var(--danger-soft)", borderRadius: 10 }}>{getErrorMessage(error)}</div>
            ) : !records.length ? (
                <div className="sub-empty" style={{ padding: "48px 0" }}>Yaqin 7 kunda zamena yo&apos;q</div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {records.map((r) => <MyCard key={r.id} r={r} me={userId} today={today} />)}
                </div>
            )}
        </div>
    );
}

/* eslint-disable react/prop-types */
function MyCard({ r, me, today }) {
    const iAmSubstitute = String(r.substitute_teacher?.id) === String(me);
    const lesson = r.lesson || {};
    const where = `${lesson.group?.name || "—"}, ${fmtTime(lesson.start_time)}–${fmtTime(lesson.end_time)}`;
    const isToday = r.date === today;
    return (
        <article className={`sub-my-card${iAmSubstitute ? " is-sub" : ""}${r.status === "cancelled" ? " is-cancel" : ""}`}>
            <div className="sub-my-date">{dateLabel(r.date)}{isToday ? " · Bugun" : ""}</div>
            {iAmSubstitute ? (
                <>
                    <p><Repeat size={15} /> Siz <strong>{r.original_teacher?.full_name}</strong> o&apos;rniga <strong>{where}</strong> darsiga kirasiz ({lesson.subject?.name || "fan"}).</p>
                    {isToday && lesson.group?.id ? (
                        <NavLink className="btn-submit sub-my-btn" to={`/group/${lesson.group.id}?lesson=${lesson.group_schedule_id}`}><ClipboardCheck size={15} /> Davomat qo&apos;yish</NavLink>
                    ) : <span className="sub-my-note">Davomat shu kuni ochiladi</span>}
                </>
            ) : r.status === "cancelled" ? (
                <p><XCircle size={15} /> <strong>{where}</strong> darsingiz o&apos;tilmaydi.</p>
            ) : (
                <p><Repeat size={15} /> <strong>{where}</strong> darsingizga <strong>{r.substitute_teacher?.full_name}</strong> kiradi.</p>
            )}
            {r.comment && <div className="sub-my-note">Izoh: {r.comment}</div>}
        </article>
    );
}
