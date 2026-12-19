import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '../baseQuary/axiosBaseQuery';

/* Zamena (dars almashtirish) — TZ: zavuch, zamena */
export const substitutionApi = createApi({
    reducerPath: 'substitutionApi',
    baseQuery: axiosBaseQuery(),
    tagTypes: ['Substitution'],
    endpoints: (builder) => ({
        // GET /substitution/day-schedule?date= — maktabning shu kundagi barcha darslari
        getDaySchedule: builder.query({
            query: (date) => ({ url: '/substitution/day-schedule', method: 'GET', params: { date } }),
            providesTags: [{ type: 'Substitution', id: 'LIST' }],
        }),
        // GET /substitution/teacher-day?teacher_id=&date= — o'qituvchining shu kundagi darslari
        getTeacherDay: builder.query({
            query: (params) => ({ url: '/substitution/teacher-day', method: 'GET', params }),
            providesTags: [{ type: 'Substitution', id: 'LIST' }],
        }),
        // GET /substitution/candidates?group_schedule_id=&date= — bo'sh o'qituvchilar (ustuvorlik bilan)
        getCandidates: builder.query({
            query: (params) => ({ url: '/substitution/candidates', method: 'GET', params }),
            providesTags: [{ type: 'Substitution', id: 'LIST' }],
            keepUnusedDataFor: 0,
        }),
        // GET /substitution?date_from=&date_to=&teacher_id= (o'qituvchiga faqat o'zi qatnashganlari)
        getSubstitutions: builder.query({
            query: (params) => ({ url: '/substitution', method: 'GET', params }),
            providesTags: [{ type: 'Substitution', id: 'LIST' }],
        }),
        // POST /substitution — tayinlash yoki yangilash; substitute_teacher_id: null = "Dars o'tilmaydi"
        saveSubstitution: builder.mutation({
            query: (data) => ({ url: '/substitution', method: 'POST', data }),
            invalidatesTags: [{ type: 'Substitution', id: 'LIST' }],
        }),
        // DELETE /substitution/:id
        deleteSubstitution: builder.mutation({
            query: (id) => ({ url: `/substitution/${id}`, method: 'DELETE' }),
            invalidatesTags: [{ type: 'Substitution', id: 'LIST' }],
        }),
    }),
});

export const {
    useGetDayScheduleQuery,
    useGetTeacherDayQuery,
    useGetCandidatesQuery,
    useGetSubstitutionsQuery,
    useSaveSubstitutionMutation,
    useDeleteSubstitutionMutation,
} = substitutionApi;
