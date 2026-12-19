/* eslint-disable react/prop-types */
import { Repeat, XCircle } from "lucide-react";

/* Davomat/baho jadvalidagi dars ustidagi belgi (TZ 2.8): "Zamena: {ism}" yoki "Dars o'tilmadi" */
export default function LessonFlag({ lesson }) {
    if (lesson?.lesson_cancelled) return <span className="sub-lesson-flag is-cancel"><XCircle size={10} /> Dars o&apos;tilmadi</span>;
    if (lesson?.substitute_teacher_name || lesson?.substitute_teacher_id) {
        return <span className="sub-lesson-flag is-sub"><Repeat size={10} /> Zamena: {lesson.substitute_teacher_name || "o'rinbosar"}</span>;
    }
    return null;
}
