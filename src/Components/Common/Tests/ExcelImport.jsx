/* eslint-disable react/prop-types */
import { useRef, useState } from 'react';
import { ArrowLeft, Check, Download, FileSpreadsheet, LoaderCircle, RefreshCw, Save, TriangleAlert, Upload } from 'lucide-react';
import { downloadTestTemplate, importTestFromExcel, previewTestImport } from '../../../store/services/test.api';
import { downloadBlob, filenameFromDisposition } from '../../../utils/files';
import { getErrorMessages, getErrorStatus, readBlobError } from '../../../utils/errors';

const MAX_BYTES = 2 * 1024 * 1024;
const payload = (response) => response?.data ?? response ?? {};
const messagesOf = (error, fallback) => {
    if (getErrorStatus(error) === 413) return ['Fayl 2 MB dan katta. Kichikroq fayl yuklang.'];
    const list = getErrorMessages(error);
    return list.length ? list : [fallback];
};

/**
 * Testni Excel'dan yuklash: 1) shablon, 2) fayl tekshiruvi (preview), 3) test ma'lumotlari va saqlash.
 */
export default function ExcelImport({ groups, subjects, onCancel, onCreated }) {
    const fileRef = useRef(null);
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [checking, setChecking] = useState(false);
    const [fileErrors, setFileErrors] = useState([]);
    const [templateBusy, setTemplateBusy] = useState(false);
    const [form, setForm] = useState({ title: '', group_id: '', subject_id: '', description: '', duration_minutes: '', is_active: true });
    const [saving, setSaving] = useState(false);
    const [saveErrors, setSaveErrors] = useState([]);

    const group = groups.find((g) => String(g.id) === String(form.group_id));
    const groupSubjectId = group?.subject?.id || group?.subject_id || '';
    const needsSubject = Boolean(group) && !groupSubjectId;
    const set = (key, value) => { setForm((current) => ({ ...current, [key]: value })); setSaveErrors([]); };

    const getTemplate = async () => {
        setTemplateBusy(true);
        try {
            const response = await downloadTestTemplate();
            downloadBlob(response.data, filenameFromDisposition(response.headers?.['content-disposition'], 'test-shablon.xlsx'));
        } catch (error) {
            setFileErrors([await readBlobError(error, "Shablonni yuklab bo'lmadi")]);
        } finally {
            setTemplateBusy(false);
        }
    };

    const chooseFile = async (event) => {
        const picked = event.target.files?.[0];
        event.target.value = '';
        if (!picked) return;
        setPreview(null);
        setFileErrors([]);
        setSaveErrors([]);
        if (!/\.xlsx$/i.test(picked.name)) { setFile(null); setFileErrors(['Faqat .xlsx (Excel) fayl yuklang']); return; }
        if (picked.size > MAX_BYTES) { setFile(null); setFileErrors(['Fayl 2 MB dan katta. Kichikroq fayl yuklang.']); return; }
        setFile(picked);
        setChecking(true);
        try {
            setPreview(payload(await previewTestImport(picked)));
        } catch (error) {
            setFileErrors(messagesOf(error, "Faylni tekshirib bo'lmadi"));
        } finally {
            setChecking(false);
        }
    };

    const errors = preview?.errors || [];
    const questions = preview?.questions || [];
    const fileOk = Boolean(preview) && !errors.length && preview.valid !== false && questions.length > 0;

    const validate = () => {
        const list = [];
        if (!fileOk) list.push("Avval xatosiz Excel faylni yuklang");
        if (!form.title.trim()) list.push('Test nomini kiriting');
        if (form.title.length > 255) list.push('Test nomi 255 belgidan oshmasin');
        if (!form.group_id) list.push('Guruhni tanlang');
        if (needsSubject && !form.subject_id) list.push('Guruhga fan biriktirilmagan — fanni tanlang');
        const minutes = form.duration_minutes === '' ? null : Number(form.duration_minutes);
        if (minutes !== null && (!Number.isInteger(minutes) || minutes < 1 || minutes > 300)) list.push('Vaqt 1 dan 300 daqiqagacha bo‘lishi kerak');
        setSaveErrors(list);
        return !list.length;
    };

    const save = async () => {
        if (!validate()) return;
        setSaving(true);
        try {
            const response = await importTestFromExcel({
                file,
                group_id: form.group_id,
                subject_id: needsSubject ? form.subject_id : undefined,
                title: form.title.trim(),
                description: form.description.trim() || undefined,
                duration_minutes: form.duration_minutes || undefined,
                is_active: form.is_active,
            });
            const data = payload(response);
            onCreated(data.code || data.data?.code || '', response);
        } catch (error) {
            setSaveErrors(messagesOf(error, "Testni saqlab bo'lmadi"));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="tests-import">
            <div className="tests-page-heading">
                <button className="tests-back-button" type="button" onClick={onCancel}><ArrowLeft size={17} /> Testlar</button>
                <h1>Excel&apos;dan yuklash</h1>
            </div>

            <section className="tests-import-step">
                <span className="tests-import-num">1</span>
                <div className="tests-import-body">
                    <h2>Shablonni yuklab oling</h2>
                    <p>Savollarni shablonga yozing va saqlang. Har qator — bitta savol: «Savol», A, B, C, D… variantlar va «To‘g‘ri javob» harfi.</p>
                    <button className="tests-button tests-button-secondary" type="button" onClick={getTemplate} disabled={templateBusy}>
                        {templateBusy ? <LoaderCircle size={16} className="tests-spin" /> : <Download size={16} />} Shablonni yuklab olish
                    </button>
                </div>
            </section>

            <section className="tests-import-step">
                <span className="tests-import-num">2</span>
                <div className="tests-import-body">
                    <h2>Faylni tanlang</h2>
                    <p>Faqat .xlsx, 2 MB gacha, ko‘pi bilan 100 ta savol.</p>
                    <input ref={fileRef} type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={chooseFile} hidden />
                    <button className="tests-import-drop" type="button" onClick={() => fileRef.current?.click()} disabled={checking}>
                        {checking ? <LoaderCircle size={22} className="tests-spin" /> : file ? <FileSpreadsheet size={22} /> : <Upload size={22} />}
                        <span>{checking ? 'Tekshirilmoqda…' : file ? file.name : 'Excel faylni tanlash'}</span>
                        {file && !checking && <small><RefreshCw size={12} /> Boshqa fayl</small>}
                    </button>

                    {!!fileErrors.length && (
                        <div className="tests-import-errors" role="alert">{fileErrors.map((e) => <div key={e}>{e}</div>)}</div>
                    )}
                    {!!errors.length && (
                        <div className="tests-import-errors" role="alert">
                            <strong><TriangleAlert size={16} /> Faylda {errors.length} ta xato bor, tuzatib qayta yuklang</strong>
                            <ul>{errors.map((e) => <li key={e}>{e}</li>)}</ul>
                        </div>
                    )}
                    {fileOk && (
                        <div className="tests-import-preview">
                            <div className="tests-import-ok"><Check size={16} /> {preview.questions_count ?? questions.length} ta savol topildi</div>
                            <ol>
                                {questions.map((q) => (
                                    <li key={q.row}>
                                        <p>{q.text}</p>
                                        <div className="tests-import-options">
                                            {(q.options || []).map((o) => (
                                                <span key={o.letter} className={o.is_correct ? 'is-correct' : ''}><b>{o.letter}</b> {o.text}{o.is_correct && <Check size={13} />}</span>
                                            ))}
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    )}
                </div>
            </section>

            <section className={`tests-import-step${fileOk ? '' : ' is-disabled'}`}>
                <span className="tests-import-num">3</span>
                <div className="tests-import-body">
                    <h2>Test ma&apos;lumotlari</h2>
                    <div className="tests-form-grid">
                        <label className="tests-field"><span>Test nomi <b>*</b></span><input value={form.title} maxLength={255} onChange={(e) => set('title', e.target.value)} placeholder="Masalan: Kasrlar — 1-chorak" /></label>
                        <label className="tests-field"><span>Guruh <b>*</b></span>
                            <select value={form.group_id} onChange={(e) => { set('group_id', e.target.value); set('subject_id', ''); }}>
                                <option value="">Guruhni tanlang</option>
                                {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                            </select>
                        </label>
                        {needsSubject && (
                            <label className="tests-field"><span>Fan <b>*</b></span>
                                <select value={form.subject_id} onChange={(e) => set('subject_id', e.target.value)}>
                                    <option value="">Fanni tanlang</option>
                                    {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </label>
                        )}
                        <label className="tests-field"><span>Vaqt (daqiqa)</span><input type="number" min={1} max={300} inputMode="numeric" value={form.duration_minutes} onChange={(e) => set('duration_minutes', e.target.value)} placeholder="Bo‘sh — cheklanmagan" /></label>
                    </div>
                    <label className="tests-field"><span>Tavsif</span><textarea value={form.description} maxLength={2000} onChange={(e) => set('description', e.target.value)} placeholder="Ixtiyoriy" /></label>
                    <label className="tests-import-check"><input type="checkbox" checked={form.is_active} onChange={(e) => set('is_active', e.target.checked)} /> Test ochiq (o‘quvchilar darhol topshira oladi)</label>
                    {!!saveErrors.length && <div className="tests-import-errors" role="alert">{saveErrors.map((e) => <div key={e}>{e}</div>)}</div>}
                    <div className="tests-import-actions">
                        <button className="tests-button tests-button-secondary" type="button" onClick={onCancel} disabled={saving}>Bekor qilish</button>
                        <button className="tests-button tests-button-primary" type="button" onClick={save} disabled={saving || !fileOk}>
                            {saving ? <LoaderCircle size={16} className="tests-spin" /> : <Save size={16} />} Saqlash
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
}
