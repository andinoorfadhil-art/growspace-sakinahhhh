import { usePage } from '@inertiajs/react';
import Icon from './Atoms/Icon';

export default function FlashNotice({ className = '' }) {
    const status = usePage().props.flash?.status;

    if (! status) {
        return null;
    }

    return (
        <div className={`mx-auto w-full ${className}`.trim()}>
            <div
                role="status"
                className="flex items-start gap-2 rounded-xl border border-[#C8A86B] bg-[#FAF7F2]/95 p-4 text-sm text-[#38271F] shadow-lg"
            >
                <Icon
                    name="check-circle"
                    className="mt-px h-4 w-4 shrink-0 text-[#8A6A32]"
                />
                <span>{status}</span>
            </div>
        </div>
    );
}
