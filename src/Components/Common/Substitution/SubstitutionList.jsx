import { useMemo, useState } from "react";
import { Download, Repeat, Trash2, UserX } from "lucide-react";
import Loading from "../../Other/UI/Loadings/Loading";
import { useGetSubstitutionsQuery } from "../../../store/services/substitution.api";
import { useGetUsersQuery } from "../../../store/services/user.api";
import { getErrorMessage } from "../../../utils/errors";
import { downloadBlob } from "../../../utils/files";
import { CancelSubstitutionModal, TeacherAbsentModal, fmtTime, isoDate, shortDate } from "./shared";

const MONTHS = ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentyabr", "Oktyabr", "Noyabr", "Dekabr"];

/* CSV (Excel ochadi): ; ajratgich, UTF-8 BOM — o'zbekcha harflar buzilmaydi */
const toCsv = (rows) => "﻿" + rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(";")).join("\r\n");

/**
 * "Zamenalar": oy bo'yicha barcha zamenalar ro'yxati (hisobot). Oraliq ≤ 93 kun — oy doim ichida.
 */
export default function SubstitutionList() {
    const now = new Date();
    const [year, setYear] = useState(now.getFullYear());
    const [month, setMonth] = useState(now.getMonth());
    const [teacherId, setTeacherId] = useState("");
    const [cancelSub, setCancelSub] = useState(null);
    const [absentOpen, setAbsentOpen] = useState(false);
    const range = useMemo(() => ({ date_from: isoDate(new Date(year, month, 1)), date_to: isoDate(new Date(year, month + 1, 0)) }), [year, month]);
    const { data, isLoading, isFetching, error } = useGetSubstitutionsQuery({ ...range, ...(teacherId && { teacher_id: teacherId }) });
    const { data: teachersData } = useGetUsersQuery({ role: "teacher", limit: 200 });
    const teachers = teachersData?.data?.records || [];
    const records = data?.data?.records || [];
    const years = [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1];

    const exportCsv = () => {
        const rows = [["Sana", "Vaqt", "Sinf", "Fan", "Kelmagan o'qituvchi", "O'rinbosar", "Izoh"],
            ...records.map((r) => [shortDate(r.date), `${fmtTime(r.lesson?.start_time)}–${fmtTime(r.lesson?.end_time)}`, r.lesson?.group?.name, r.lesson?.subject?.name,
                r.original_teacher?.full_name, r.status === "cancelled" ? "O'tilmadi" : r.substitute_teacher?.full_name, r.comment || ""])];
        downloadBlob(new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" }), `zamenalar-${range.date_from.slice(0, 7)}.csv`);
    };

    return (
        <div>
            <div className="page-header">
                <div className="page-title"><span className="page-title-icon"><Repeat size={18} /></span>Zamenalar</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button className="btn-create" onClick={() => setAbsentOpen(true)}><UserX size={15} /> O&apos;qituvchi kelmadi</button>
                    <button className="btn-refresh" onClick={exportCsv} disabled={!records.length} title="Excel'ga yuklash"><Download size={15} /></button>
                </div>
            </div>
            <div className="search-bar">
                <select className="search-select" value={year} onChange={(e) => setYear(+e.target.value)}>{years.map((y) => <option key={y} value={y}>{y}</option>)}</select>
                <select className="search-select" value={month} onChange={(e) => setMonth(+e.target.value)}>{MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}</select>
                <select className="search-select" value={teacherId} onChange={(e) => setTeacherId(e.target.value)}>
                    <option value="">Barcha o&apos;qituvchilar</option>
                    {teachers.map((t) => <option key={t.id} value={t.id}>{t.full_name}</option>)}
                </select>
            </div>

            {isLoading ? <Loading /> : error ? (
                <div role="alert" style={{ color: "var(--danger)", padding: 12, background: "var(--danger-soft)", borderRadius: 10 }}>{getErrorMessage(error, "Ro'yxatni yuklab bo'lmadi")}</div>
            ) : (
                <div className="data-table-wrap" style={{ opacity: isFetching ? 0.6 : 1 }}>
                    <table className="data-table">
                        <thead><tr><th>Sana</th><th>Vaqt</th><th>Sinf</th><th>Fan</th><th>Kelmagan o&apos;qituvchi</th><th>O&apos;rinbosar</th><th>Izoh</th><th>Amal</th></tr></thead>
                        <tbody>
                            {!records.length ? (
                                <tr><td colSpan={8} style={{ textAlign: "center", padding: "36px 16px", color: "var(--text-muted)" }}>Bu oyda zamena bo&apos;lmagan</td></tr>
                            ) : records.map((r) => (
                                <tr key={r.id}>
                                    <td style={{ whiteSpace: "nowrap" }}>{shortDate(r.date)}</td>
                                    <td style={{ whiteSpace: "nowrap" }}>{fmtTime(r.lesson?.start_time)}–{fmtTime(r.lesson?.end_time)}</td>
                                    <td style={{ fontWeight: 600 }}>{r.lesson?.group?.name || "—"}</td>
                                    <td>{r.lesson?.subject?.name || "—"}</td>
                                    <td>{r.original_teacher?.full_name || "—"}</td>
                                    <td>{r.status === "cancelled"
                                        ? <span style={{ color: "var(--danger)", fontWeight: 700 }}>O&apos;tilmadi</span>
                                        : <span style={{ color: "var(--success)", fontWeight: 700 }}>{r.substitute_teacher?.full_name || "—"}</span>}</td>
                                    <td style={{ color: "var(--text-secondary)" }}>{r.comment || "—"}</td>
                                    <td><button className="action-btn action-btn-danger" title="Bekor qilish" onClick={() => setCancelSub(r)}><Trash2 size={13} /></button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {cancelSub && <CancelSubstitutionModal substitution={cancelSub} onClose={() => setCancelSub(null)} />}
            {absentOpen && <TeacherAbsentModal onClose={() => setAbsentOpen(false)} />}
        </div>
    );
}
