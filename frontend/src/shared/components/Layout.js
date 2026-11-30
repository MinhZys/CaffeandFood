import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Outlet } from 'react-router-dom';
export default function Layout({ title }) {
    return (_jsxs("div", { className: "app-layout", children: [_jsx("header", { className: "app-header", children: _jsx("h1", { children: title }) }), _jsx("main", { className: "app-main", children: _jsx(Outlet, {}) })] }));
}
