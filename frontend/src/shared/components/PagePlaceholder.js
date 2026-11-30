import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function PagePlaceholder({ title, description }) {
    return (_jsxs("div", { style: { padding: '2rem', textAlign: 'center' }, children: [_jsx("h2", { children: title }), _jsx("p", { style: { color: '#666' }, children: description || 'This page is under development.' })] }));
}
