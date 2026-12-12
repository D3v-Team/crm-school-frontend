/* eslint-disable react/prop-types */
import { useState } from "react";
import { useSelector } from "react-redux";
import { Pencil, Wallet } from "lucide-react";
import Modal from "../../Other/UI/Modal/Modal";
import { Alert } from "../../Other/UI/Alert/Alert";
import { useUpdateStudentPriceMutation } from "../../../store/services/student.api";
import { getErrorMessage, getErrorStatus } from "../../../utils/errors";

const PRICE_EDITORS = ["admin", "super_admin", "cashier"];
const MAX_PRICE = 100_000_000;

export const formatPrice = (value) => {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? `${Math.round(number).toLocaleString("ru-RU")} so'm` : "—";
};

/* "1 250 000" → 1250000 */
const parsePrice = (text) => Number(String(text).replace(/[^\d]/g, ""));
const groupDigits = (text) => {
    const digits = String(text).replace(/[^\d]/g, "").replace(/^0+(?=\d)/, "");
    return digits ? Number(digits).toLocaleString("ru-RU") : "";
};

export const useCanEditPrice = () => {
    const role = useSelector((state) => state.auth?.role);
    return PRICE_EDITORS.includes(role);
};

/**
 * O'quvchining oylik narxi: ko'rsatish + (admin, super_admin, kassir uchun) tahrirlash.
 * Guruh ichida, kassirning o'quvchilar bo'limida va o'quvchi kartasida ishlatiladi.
 */
export default function StudentPrice({ student, compact = false, onSaved }) {
    const role = useSelector((state) => state.auth?.role);
    const canEdit = PRICE_EDITORS.includes(role);
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState("");
    const [error, setError] = useState("");
    const [updatePrice, { isLoading }] = useUpdateStudentPriceMutation();

    const openEditor = () => {
        setValue(student?.price ? groupDigits(Math.round(Number(student.price))) : "");
        setError("");
        setOpen(true);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!String(value).trim()) { setError("Narxni kiriting"); return; }
        const price = parsePrice(value);
        if (!Number.isFinite(price) || price < 0) { setError("Narx manfiy bo'lishi mumkin emas"); return; }
        if (price > MAX_PRICE) { setError("Narx juda katta — summani tekshiring"); return; }
        if (price === Math.round(Number(student.price || 0))) { setOpen(false); return; }
        try {
            await updatePrice({ id: student.id, price, asCashier: role === "cashier" }).unwrap();
            Alert(`${student.full_name}: narx ${formatPrice(price)} qilib o'zgartirildi`, "success");
            setOpen(false);
            onSaved?.(price);
        } catch (requestError) {
            const status = getErrorStatus(requestError);
            // Kassir endpointi serverda hali yo'q bo'lsa (404) yoki ruxsat yopiq bo'lsa (403)
            if (role === "cashier" && (status === 404 || status === 403)) {
                setError("Serverda kassir uchun narxni o'zgartirish hali yoqilmagan. Administratorga murojaat qiling.");
                return;
            }
            setError(getErrorMessage(requestError, "Narxni saqlab bo'lmadi"));
        }
    };

    return (
        <>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontWeight: 700, color: student?.price > 0 ? "var(--accent)" : "var(--text-muted)", fontSize: compact ? "0.78rem" : "0.85rem" }}>
                    {!compact && <Wallet size={12} />}
                    {formatPrice(student?.price)}
                </span>
                {canEdit && (
                    <button type="button" className="action-btn action-btn-ghost" onClick={openEditor}
                        title="Narxni o'zgartirish" aria-label={`${student?.full_name || "O'quvchi"} narxini o'zgartirish`}
                        style={{ width: 30, height: 30, minWidth: 30, minHeight: 30 }}>
                        <Pencil size={13} />
                    </button>
                )}
            </span>

            {open && (
                <Modal open onClose={() => !isLoading && setOpen(false)} title="Oylik narxni o'zgartirish" size="sm">
                    <form onSubmit={handleSubmit}>
                        <p style={{ margin: "0 0 12px", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                            <strong style={{ color: "var(--text-primary)" }}>{student.full_name}</strong> — hozirgi narx: {formatPrice(student.price)}
                        </p>
                        <label style={{ display: "block", fontSize: "0.72rem", color: "var(--text-muted)", marginBottom: 4 }}>Yangi narx (so&apos;m)</label>
                        <input
                            className="search-input"
                            style={{ paddingLeft: 14, fontSize: "1.05rem", fontWeight: 700 }}
                            inputMode="numeric"
                            autoFocus
                            value={value}
                            onChange={(event) => { setValue(groupDigits(event.target.value)); setError(""); }}
                            placeholder="Masalan: 350 000"
                            aria-invalid={Boolean(error)}
                        />
                        <p style={{ margin: "8px 0 0", fontSize: "0.72rem", color: "var(--text-muted)" }}>
                            Narx o&apos;quvchining barcha guruhlari uchun bitta. Allaqachon yozilgan oylik to&apos;lovlar o&apos;zgarmaydi — yangi narx to&apos;lov yozuvi hali yo&apos;q oylar uchun hisoblanadi.
                        </p>
                        {error && <p role="alert" style={{ margin: "8px 0 0", fontSize: "0.78rem", color: "var(--danger)" }}>{error}</p>}
                        <div className="modal-footer">
                            <button type="button" className="btn-cancel" onClick={() => setOpen(false)} disabled={isLoading}>Bekor qilish</button>
                            <button type="submit" className="btn-submit" disabled={isLoading}>
                                <Wallet size={14} /> {isLoading ? "Saqlanmoqda..." : "Saqlash"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </>
    );
}
