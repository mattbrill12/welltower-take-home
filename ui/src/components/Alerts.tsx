import { AlertTriangle, Check } from 'lucide-react';

interface AlertsProps {
    error: string | null;
    success: string | null;
}

export default function Alerts({ error, success }: AlertsProps) {
    return (
        <>
            {error && (
                <div className="alert alert-error">
                    <AlertTriangle size={24} />
                    <div style={{ flex: 1 }}>{error}</div>
                </div>
            )}
            {success && (
                <div className="alert alert-success">
                    <Check size={24} />
                    <div style={{ flex: 1 }}>{success}</div>
                </div>
            )}
        </>
    );
}
