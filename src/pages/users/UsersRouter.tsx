// src/pages/users/UsersRouter.tsx
import { Routes, Route, Navigate } from 'react-router-dom';
import { UserList } from './UserList';
import { UserForm } from './UserForm';
import { UserDetail } from './UserDetail';

export const UsersRouter = () => {
    return (
        <Routes>
            <Route index element={<UserList />} />
            <Route path="nuevo" element={<UserForm />} />
            <Route path=":id" element={<UserDetail />} />
            <Route path=":id/editar" element={<UserForm />} />
            <Route path="*" element={<Navigate to="/usuarios" replace />} />
        </Routes>
    );
};  