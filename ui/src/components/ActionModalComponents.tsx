import React from "react";

interface ModalWrapperProps {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
}

// Modal Overlay and Content wrapper component
export const ModalWrapper: React.FC<ModalWrapperProps> = ({ isOpen, onClose, children }) => (
    <div
        className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 transition-opacity ${isOpen ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
        onClick={onClose}
    >
        <div
            className="bg-white rounded-lg shadow-lg max-w-md w-full max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom"
            onClick={(e) => e.stopPropagation()}
        >
            {children}
        </div>
    </div>
);

interface ModalHeaderProps {
    title: string;
    subtitle?: string;
    onClose: () => void;
}

// Modal Header component
export const ModalHeader: React.FC<ModalHeaderProps> = ({ title, subtitle, onClose }) => (
    <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
        <div>
            <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
            {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <button
            onClick={onClose}
            className="inline-flex items-center justify-center w-8 h-8 text-slate-400 hover:text-slate-600 transition-colors"
        >
            ✕
        </button>
    </div>
);

interface FormGroupProps {
    label?: string;
    children: React.ReactNode;
}

// Form Group component
export const FormGroup: React.FC<FormGroupProps> = ({ label, children }) => (
    <div className="mb-5">
        {label && (
            <label className="block text-sm font-medium text-slate-700 mb-2">
                {label}
            </label>
        )}
        {children}
    </div>
);

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
}

// Form Input component
export const FormInput: React.FC<FormInputProps> = ({
    label,
    className,
    ...props
}) => (
    <FormGroup label={label}>
        <input
            {...props}
            className={`w-full px-3 py-2 border border-slate-300 rounded-md bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors ${className || ''}`}
        />
    </FormGroup>
);

interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    options: React.ReactNode;
}

// Form Select component
export const FormSelect: React.FC<FormSelectProps> = ({
    label,
    options,
    className,
    ...props
}) => (
    <FormGroup label={label}>
        <select
            {...props}
            className={`w-full px-3 py-2 border border-slate-300 rounded-md bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors ${className || ''}`}
        >
            {options}
        </select>
    </FormGroup>
);

interface FormActionsProps {
    onCancel: () => void;
    onSubmit: (e?: React.FormEvent) => void;
    submitLabel: string;
    submitVariant?: "primary" | "danger" | "success";
    loading?: boolean;
}

// Form Actions component
export const FormActions: React.FC<FormActionsProps> = ({
    onCancel,
    onSubmit,
    submitLabel,
    submitVariant = "primary",
    loading = false,
}) => {
    const submitClasses = {
        primary: "bg-blue-600 hover:bg-blue-700 text-white",
        danger: "bg-red-600 hover:bg-red-700 text-white",
        success: "bg-green-600 hover:bg-green-700 text-white",
    };

    return (
        <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
            <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 border border-slate-300 rounded-md text-slate-700 font-medium hover:bg-slate-50 transition-colors"
            >
                Cancel
            </button>
            <button
                type="submit"
                onClick={onSubmit}
                disabled={loading}
                className={`px-4 py-2 rounded-md font-medium transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${submitClasses[submitVariant]}`}
            >
                {loading ? "Processing..." : submitLabel}
            </button>
        </div>
    );
};

interface ErrorAlertProps {
    message: string | null;
}

// Error Alert component
export const ErrorAlert: React.FC<ErrorAlertProps> = ({ message }) =>
    message ? (
        <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-800 text-sm flex items-start gap-2">
            <span className="text-lg flex-shrink-0">⚠️</span>
            <span>{message}</span>
        </div>
    ) : null;
