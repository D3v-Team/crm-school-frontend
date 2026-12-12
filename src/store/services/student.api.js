import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '../baseQuary/axiosBaseQuery';

export const studentApi = createApi({
    reducerPath: 'studentApi',
    baseQuery: axiosBaseQuery(),
    tagTypes: ['Student'],
    endpoints: (builder) => ({
        // GET /api/student
        getStudents: builder.query({
            query: (params) => ({
                url: '/student',
                method: 'GET',
                params,
            }),
            providesTags: (result) => {
                if (!result) return [{ type: 'Student', id: 'LIST' }];
                const records = result?.data?.records || [];
                if (records.length === 0) return [{ type: 'Student', id: 'LIST' }];
                const studentTags = records.map((student) => ({ type: 'Student', id: student.id }));
                return [...studentTags, { type: 'Student', id: 'LIST' }];
            },
        }),
        // GET /api/student/{id}
        getStudentById: builder.query({
            query: (id) => ({
                url: `/student/${id}`,
                method: 'GET',
            }),
            providesTags: (result, error, id) => [{ type: 'Student', id }],
        }),
        // POST /api/student
        createStudent: builder.mutation({
            query: (data) => ({
                url: '/student',
                method: 'POST',
                data,
            }),
            invalidatesTags: [{ type: 'Student', id: 'LIST' }],
        }),
        // PUT /api/student/{id}
        updateStudent: builder.mutation({
            query: ({ id, data }) => ({
                url: `/student/${id}`,
                method: 'PUT',
                data,
            }),
            invalidatesTags: (result, error, { id }) => [{ type: 'Student', id }],
        }),
        // DELETE /api/student/{id}
        deleteStudent: builder.mutation({
            query: (id) => ({
                url: `/student/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: (result, error, id) => [{ type: 'Student', id }, { type: 'Student', id: 'LIST' }],
        }),
        // PATCH /api/student/{id}/assign-group
        assignGroup: builder.mutation({
            query: ({ id, data }) => ({
                url: `/student/${id}/assign-group`,
                method: 'PATCH',
                data,
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'Student', id },
                { type: 'Student', id: 'LIST' },
            ],
        }),
        // O'quvchining oylik narxi.
        // Admin/super_admin: PUT /student/{id} { price } (qisman yangilash).
        // Kassir: PATCH /student/{id}/price { price } — kassirga PUT yopiq (ism/telefonni o'zgartira olmasin).
        updateStudentPrice: builder.mutation({
            query: ({ id, price, asCashier }) => asCashier
                ? { url: `/student/${id}/price`, method: 'PATCH', data: { price } }
                : { url: `/student/${id}`, method: 'PUT', data: { price } },
            invalidatesTags: (result, error, { id }) => [
                { type: 'Student', id },
                { type: 'Student', id: 'LIST' },
            ],
        }),
        // PATCH /api/student/{id}/assign-parent
        assignParent: builder.mutation({
            query: ({ id, data }) => ({
                url: `/student/${id}/assign-parent`,
                method: 'PATCH',
                data,
            }),
            invalidatesTags: (result, error, { id }) => [{ type: 'Student', id }],
        }),
        // PATCH /api/student/{id}/status
        updateStudentStatus: builder.mutation({
            query: ({ id, data }) => ({
                url: `/student/${id}/status`,
                method: 'PATCH',
                data,
            }),
            // Arxivlash o'quvchini barcha guruhlardan chiqaradi — ro'yxat ham yangilanadi
            invalidatesTags: (result, error, { id }) => [{ type: 'Student', id }, { type: 'Student', id: 'LIST' }],
        }),
        // PATCH /api/student/{id}/unassign-group
        // body { group_id } — shu guruhdan; {} — barcha guruhlardan chiqaradi
        unassignGroup: builder.mutation({
            query: ({ id, data = {} }) => ({
                url: `/student/${id}/unassign-group`,
                method: 'PATCH',
                data,
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'Student', id },
                { type: 'Student', id: 'LIST' },
            ],
        }),
        // PATCH /api/student/{id}/unassign-parent
        unassignParent: builder.mutation({
            query: (id) => ({
                url: `/student/${id}/unassign-parent`,
                method: 'PATCH',
            }),
            invalidatesTags: (result, error, id) => [{ type: 'Student', id }],
        }),
    }),
});

// Экспорт хуков
export const {
    useGetStudentsQuery,
    useLazyGetStudentsQuery,
    useGetStudentByIdQuery,
    useLazyGetStudentByIdQuery,
    useCreateStudentMutation,
    useUpdateStudentMutation,
    useUpdateStudentPriceMutation,
    useDeleteStudentMutation,
    useAssignGroupMutation,
    useAssignParentMutation,
    useUpdateStudentStatusMutation,
    useUnassignGroupMutation,
    useUnassignParentMutation,
} = studentApi;