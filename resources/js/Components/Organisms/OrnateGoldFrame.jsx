import Icon from '../Atoms/Icon';

const OUTER_POLISH =
    'linear-gradient(135deg, #3A240C 0%, #8A5E22 9%, #C99A4C 20%, #F0D79A 31%, #B88A3D 42%, #6A4415 53%, #9A6B24 64%, #E8C87C 76%, #B07D32 87%, #4A2E0B 100%)';

const INNER_MOULDING =
    'linear-gradient(135deg, #5E3D12 0%, #B88A3D 18%, #E8C87C 34%, #9A6B24 50%, #4A2E0B 68%, #B88A3D 84%, #E8C87C 100%)';

const ENGRAVED_TEXTURE =
    'repeating-linear-gradient(135deg, rgba(58, 36, 12, 0.8) 0px, rgba(58, 36, 12, 0.8) 1px, transparent 1px, transparent 4px), repeating-linear-gradient(45deg, rgba(255, 235, 170, 0.45) 0px, rgba(255, 235, 170, 0.45) 1px, transparent 1px, transparent 7px)';

const BEADED_MOULDING =
    'radial-gradient(circle at 50% 50%, #F3DCA4 0px, #F3DCA4 1.2px, #6A4415 1.3px, #4A2E0B 2.6px, transparent 2.8px)';

function CornerOrnament({ className = '' }) {
    return (
        <svg
            viewBox="0 0 72 72"
            aria-hidden="true"
            className={`pointer-events-none absolute z-10 h-9 w-9 text-[#F0D79A] drop-shadow-[0_1px_1px_rgba(42,24,5,0.95)] sm:h-11 sm:w-11 ${className}`.trim()}
        >
            <g
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M6 6h23M6 6v23" />
                <path d="M10.5 10.5h14M10.5 10.5v14" opacity="0.72" />
                <path d="M15 35c0-9 5-16 15-18M35 15c-9 0-16 5-18 15" opacity="0.6" />
                <path
                    d="M21 43c1-7 5-12 11-15 4-2 8-2 11-1-3 3-5 7-6 11-2 7-7 11-16 11z"
                    fill="currentColor"
                    fillOpacity="0.16"
                />
                <path
                    d="M43 21c7 1 12 5 15 11 2 4 2 8 1 11-3-3-7-5-11-6-7-2-11-7-11-16z"
                    fill="currentColor"
                    fillOpacity="0.16"
                />
                <path d="M37 37c2-4 5-6 9-7-1 4-3 7-6 10-1 1-2 2-3 3-1-2-1-4 0-6z" />
                <circle cx="15.5" cy="15.5" r="1.8" fill="currentColor" fillOpacity="0.8" />
            </g>
        </svg>
    );
}

function SideOrnament({ className = '' }) {
    return (
        <svg
            viewBox="0 0 96 18"
            aria-hidden="true"
            className={`pointer-events-none absolute z-10 h-[14px] w-[72px] text-[#F3DCA4] drop-shadow-[0_1px_1px_rgba(42,24,5,0.95)] ${className}`.trim()}
        >
            <g
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M3 9h26M67 9h26" />
                <path d="M29 9c5 0 6-4 11-4M67 9c-5 0-6-4-11-4" opacity="0.68" />
                <path d="M29 9c5 0 6 4 11 4M67 9c-5 0-6 4-11 4" opacity="0.68" />
                <path
                    d="M39 5c2-2 6-2 9 0-3 2-7 2-9 0z"
                    fill="currentColor"
                    fillOpacity="0.22"
                />
                <circle cx="48" cy="9" r="4.4" opacity="0.58" />
                <circle cx="48" cy="9" r="2.1" fill="currentColor" fillOpacity="0.62" />
            </g>
        </svg>
    );
}

export default function OrnateGoldFrame({
    src,
    alt = '',
    className = '',
    imageClassName = '',
    loading = 'lazy',
}) {
    return (
        <figure className={`relative w-full ${className}`.trim()}>
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 -z-10 rounded-[42px] opacity-80 blur-2xl sm:-inset-9"
                style={{
                    background:
                        'radial-gradient(ellipse at 50% 35%, rgba(232, 200, 124, 0.26) 0%, rgba(154, 107, 36, 0.14) 42%, rgba(24, 28, 24, 0) 72%)',
                }}
            />

            <div
                className="relative rounded-[18px] p-[3px] shadow-[0_38px_70px_-26px_rgba(0,0,0,0.95),0_20px_42px_-22px_rgba(74,46,11,0.8)]"
                style={{
                    backgroundImage:
                        'linear-gradient(145deg, #2A1907 0%, #6A4415 18%, #C99A4C 42%, #4A2E0B 60%, #8A5E22 82%, #2A1907 100%)',
                }}
            >
                <div
                    className="relative rounded-[15px] p-[7px] sm:p-[9px]"
                    style={{
                        backgroundImage: OUTER_POLISH,
                        boxShadow:
                            'inset 0 1px 1px rgba(255, 246, 214, 0.85), inset 0 -3px 5px rgba(42, 24, 5, 0.85), inset 3px 0 4px rgba(255, 235, 170, 0.22), inset -3px 0 4px rgba(42, 24, 5, 0.55)',
                    }}
                >
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-[15px] opacity-40 mix-blend-overlay"
                        style={{ backgroundImage: ENGRAVED_TEXTURE }}
                    />

                    <CornerOrnament className="left-1 top-1" />
                    <CornerOrnament className="right-1 top-1 rotate-90" />
                    <CornerOrnament className="bottom-1 right-1 rotate-180" />
                    <CornerOrnament className="bottom-1 left-1 -rotate-90" />

                    <SideOrnament className="left-1/2 top-[2px] -translate-x-1/2" />
                    <SideOrnament className="bottom-[2px] left-1/2 -translate-x-1/2 rotate-180" />
                    <SideOrnament className="left-[2px] top-1/2 -translate-y-1/2 rotate-90" />
                    <SideOrnament className="right-[2px] top-1/2 -translate-y-1/2 -rotate-90" />

                    <div
                        className="relative rounded-[10px] p-[3px]"
                        style={{
                            backgroundImage: INNER_MOULDING,
                            boxShadow:
                                'inset 0 0 0 1px rgba(74, 46, 11, 0.9), 0 1px 2px rgba(255, 235, 170, 0.28)',
                        }}
                    >
                        <div
                            className="relative rounded-[8px] p-[5px] shadow-[inset_0_1px_3px_rgba(42,24,5,0.85)]"
                            style={{
                                backgroundImage: BEADED_MOULDING,
                                backgroundSize: '7px 7px',
                            }}
                        >
                            <div className="relative overflow-hidden rounded-[5px] border border-[#E8C87C]/60 bg-[#0F0D09] p-[3px] shadow-[inset_0_0_18px_rgba(0,0,0,0.9)]">
                                <div className="relative aspect-[4/5] overflow-hidden rounded-[3px] bg-[#0F0D09]">
                                    {src ? (
                                        <img
                                            src={src}
                                            alt={alt}
                                            loading={loading}
                                            decoding="async"
                                            draggable={false}
                                            className={`h-full w-full object-cover transition-transform duration-[1400ms] ease-out ${imageClassName}`.trim()}
                                        />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#8A5E22] to-[#24150E]">
                                            <Icon name="eye" className="h-8 w-8 text-[#F0D79A]" />
                                        </div>
                                    )}

                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-0"
                                        style={{
                                            background:
                                                'radial-gradient(ellipse at 50% 0%, rgba(255, 214, 140, 0.22) 0%, rgba(255, 200, 110, 0.06) 38%, transparent 62%), linear-gradient(180deg, transparent 62%, rgba(20, 12, 4, 0.24) 100%)',
                                        }}
                                    />
                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-0 rounded-[3px] shadow-[inset_0_0_34px_rgba(15,9,3,0.5)]"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </figure>
    );
}
