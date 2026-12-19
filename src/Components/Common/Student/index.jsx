import { useEffect, useState } from "react";
import { can } from '../../../app/permissions/roles';
import { useLazyGetStudentsQuery } from "../../../store/services/student.api";
import { useGetGroupsQuery } from "../../../store/services/group.api";
import { useGetUsersQuery } from "../../../store/services/user.api";
import Create from "./__components/Create";
import Edit from "./__components/Edit";
import AddGroup from "./__components/AddGroup";
import ArchiveStudent from "./__components/Archive";
import StudentPrice from "../Shared/StudentPrice";
import QuickPayment from "./__components/QuickPayment";
import Loading from "../../Other/UI/Loadings/Loading";
import { NavLink } from "react-router-dom";
import {
    ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight,
    Search, Users, Eye, RefreshCw, Camera, CameraOff, X,
} from "lucide-react";
import { useAppSelector } from "../../../store/hooks";
import Cookies from "js-cookie";
import DebouncedSearchInput from "../../Other/UI/DebouncedSearchInput";

export default function Student() {
    const roleFromStore = useAppSelector(s => s.auth?.role);
    const role = roleFromStore || Cookies.get('role');
    const isTeacher = role === 'teacher';
    // Zavuch ro'yxatni ko'radi va guruhga biriktiradi, lekin o'quvchini yaratmaydi/tahrirlamaydi
    const canManageStudents = can(role, 'manageStudents');
    const canAssignGroup = can(role, 'assignStudentGroup');

    const [page, setPage] = useState(1);
    const [limit] = useState(30);
    const [search, setSearch] = useState("");
    // Default: show only active students
    const [isActiveFilter, setIsActiveFilter] = useState(true);
    const [groupId, setGroupId] = useState("");
    const [teacherId, setTeacherId] = useState("");

    const [trigger, { data, isLoading, error }] = useLazyGetStudentsQuery();
    const { data: groupsData } = useGetGroupsQuery({ limit: 200 });
    const { data: teachersData } = useGetUsersQuery({ role: "teacher", limit: 200 });
    const groups = groupsData?.data?.records || [];
    const teachers = teachersData?.data?.records || [];

    const fetchStudents = (p = page, s = search, f = isActiveFilter) => {
        trigger({
            page: p,
            limit,
            ...(s && { search: s }),
            ...(f !== null && { is_active: f }),
            ...(groupId && { group_id: groupId }),
            ...(teacherId && { teacher_id: teacherId }),
        });
    };

    useEffect(() => { trigger({ page: 1, limit, is_active: true }); }, [trigger, limit]);
    const handleSearch = () => { setPage(1); fetchStudents(1, search, isActiveFilter); };
    const handleClear = () => { setSearch(""); setPage(1); fetchStudents(1, "", isActiveFilter); };

    const handleFilterChange = (e) => {
        const v = e.target.value;
        const f = v === "active" ? true : false; // only active / inactive
        setIsActiveFilter(f);
        setPage(1);
        fetchStudents(1, search, f);
    };
    const handleGroupChange = (event) => {
        setGroupId(event.target.value);
        setPage(1);
        trigger({ page: 1, limit, is_active: isActiveFilter, ...(search && { search }), ...(event.target.value && { group_id: event.target.value }), ...(teacherId && { teacher_id: teacherId }) });
    };
    const handleTeacherChange = (event) => {
        setTeacherId(event.target.value);
        setPage(1);
        trigger({ page: 1, limit, is_active: isActiveFilter, ...(search && { search }), ...(groupId && { group_id: groupId }), ...(event.target.value && { teacher_id: event.target.value }) });
    };

    const showingActive = isActiveFilter !== false; // true = active tab

    const students = data?.data?.records || [];
    const pagination = data?.data?.pagination || {};
    const totalPages = pagination.total_pages || 1;
    const currentPage = pagination.currentPage || 1;

    const goTo = (p) => { setPage(p); fetchStudents(p); };

    return (
        <div>
            <div className="page-toolbar">
                <div style={{ display:'flex', alignItems:'center', gap:10, marginRight:'auto' }}>
                    <span className="page-title-icon"><Users size={18}/></span>
                    <span style={{ fontSize:'1.1rem', fontWeight:700, color:'var(--text-primary)' }}>O'quvchilar</span>
                </div>
                <div className="search-input-wrap">
                    <Search className="search-icon" size={16}/>
                    <DebouncedSearchInput className="search-input" type="text" placeholder="Ism yoki telefon..."
                        value={search} onChange={setSearch} onSearch={value => { setPage(1); fetchStudents(1, value, isActiveFilter); }}/>
                    {search && (
                        <button className="toolbar-clear-btn" onClick={handleClear}><X size={14}/></button>
                    )}
                </div>
                <select className="search-select" value={isActiveFilter ? "active" : "inactive"} onChange={handleFilterChange}>
                    <option value="active">Faol</option>
                    <option value="inactive">Arxiv</option>
                </select>
                {!isTeacher && (
                    <>
                        <select className="search-select" value={groupId} onChange={handleGroupChange}>
                            <option value="">Barcha guruhlar</option>
                            {groups.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}
                        </select>
                        <select className="search-select" value={teacherId} onChange={handleTeacherChange}>
                            <option value="">Barcha o'qituvchilar</option>
                            {teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.full_name}</option>)}
                        </select>
                    </>
                )}
                {canManageStudents && <Create/>}
            </div>

            {isLoading && <Loading />}
            {error && (
                <div style={{ background: 'var(--danger-soft)', border: '1px solid var(--danger)', color: 'var(--danger)', padding: '12px 16px', borderRadius: 10 }}>
                    Xatolik: {error.data?.message || "Noma'lum xatolik"}
                </div>
            )}

            {!isLoading && !error && (
                <>
                    <div className="data-table-wrap">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>№</th>
                                    <th>To'liq ism</th>
                                    <th>Telefon</th>
                                    <th>Narx</th>
                                    <th>Holat</th>
                                    <th>Guruh</th>
                                    <th>Kamera</th>
                                    <th>Amallar</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--text-muted)' }}>
                                            O'quvchilar topilmadi
                                        </td>
                                    </tr>
                                ) : students.map((s, i) => {
                                    const cameraLinked = !!s.hikvision_code;
                                    return (
                                        <tr key={s.id}>
                                            <td style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontFamily: 'monospace' }}>
                                                {(currentPage - 1) * limit + i + 1}
                                            </td>
                                            <td style={{ fontWeight: 600 }}>{s.full_name}</td>
                                            <td style={{ color: 'var(--text-secondary)' }}>{s.phone || "—"}</td>
                                            <td><StudentPrice student={s} /></td>
                                            <td>
                                                <span className={s.is_active ? 'badge badge-active' : 'badge badge-inactive'}>
                                                    {s.is_active ? "Faol" : "Arxivda"}
                                                </span>
                                            </td>
                                            <td>
                                                {s.groups?.length ? (
                                                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                                                        {s.groups.map((group) => <span key={group.id} style={{ padding: "2px 7px", borderRadius: 99, background: "var(--accent-soft)", color: "var(--accent)", fontSize: "0.68rem", fontWeight: 600 }}>{group.name}</span>)}
                                                    </div>
                                                ) : <span style={{ color: "var(--text-muted)" }}>—</span>}
                                            </td>
                                            {/* Camera status */}
                                            <td>
                                                {cameraLinked ? (
                                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.72rem', fontWeight: 600, padding: '3px 10px', borderRadius: 99, background: 'var(--success-soft)', color: 'var(--success)' }}>
                                                        <Camera size={11} /> Ulangan
                                                    </span>
                                                ) : (
                                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.72rem', fontWeight: 600, padding: '3px 10px', borderRadius: 99, background: 'var(--input-bg)', color: 'var(--text-muted)' }}>
                                                        <CameraOff size={11} /> Ulanmagan
                                                    </span>
                                                )}
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                                    <NavLink to={`/student/${s.id}`}>
                                                        <button className="action-btn action-btn-ghost" title="Ko'rish">
                                                            <Eye size={14} />
                                                        </button>
                                                    </NavLink>
                                                    {canAssignGroup && s.is_active && <AddGroup onAdd={() => fetchStudents(page)} studentID={s.id} assignedGroups={s.groups || []} />}
                                                    {canManageStudents && <Edit student={s} />}
                                                    {/* O'chirish = arxivlash (backend o'quvchini o'chirmaydi), shuning uchun bitta tugma:
                                                        faol — Arxivlash, arxivdagi — Arxivdan qaytarish */}
                                                    {canManageStudents && <ArchiveStudent student={s} />}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <div className="pagination">
                        <span />
                        <div className="pagination-controls">
                            <button className="page-btn" onClick={() => goTo(1)} disabled={currentPage <= 1}><ChevronsLeft size={15} /></button>
                            <button className="page-btn" onClick={() => goTo(currentPage - 1)} disabled={currentPage <= 1}><ChevronLeft size={15} /></button>
                            <span className="page-current">{currentPage}</span>
                            <button className="page-btn" onClick={() => goTo(currentPage + 1)} disabled={currentPage >= totalPages}><ChevronRight size={15} /></button>
                            <button className="page-btn" onClick={() => goTo(totalPages)} disabled={currentPage >= totalPages}><ChevronsRight size={15} /></button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
