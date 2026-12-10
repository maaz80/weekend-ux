"use client";

export default function KeyTakeaways({ takeaways = [] }) {
    const items = Array.isArray(takeaways)
        ? takeaways.map((item) => String(item || "").trim()).filter(Boolean)
        : [];

    if (items.length === 0) return null;

    const renderPoint = (text) => {
        const colonIdx = text.indexOf(":");
        if (colonIdx > 0 && colonIdx <= 80) {
            const before = text.slice(0, colonIdx + 1);
            const after = text.slice(colonIdx + 1);
            const hasScheme = /^https?$/i.test(text.slice(0, colonIdx).trim());
            if (!hasScheme && after.trim()) {
                return (
                    <>
                        <strong className="font-semibold text-[#1C1C1C]">{before}</strong>
                        <span className="text-neutral-600">{after}</span>
                    </>
                );
            }
        }
        return <span className="text-neutral-700">{text}</span>;
    };

    return (
        <aside
            aria-label="Key Takeaways"
            className="bg-white rounded-2xl border border-[#E8E2D2] p-5 sm:p-7 shadow-[0_1px_4px_rgba(0,0,0,0.04)]"
        >
            <div className="flex items-center gap-2.5 mb-4">
                <span className="w-1.5 h-5 rounded-full bg-official shrink-0" aria-hidden="true" />
                <h2 className="font-Barlow font-bold text-[18px] sm:text-[20px] text-[#1C1C1C] leading-snug">
                    Key Takeaways
                </h2>
            </div>

            <ul className="space-y-2.5 sm:space-y-3">
                {items.map((point, index) => (
                    <li
                        key={index}
                        className="flex items-start gap-3 text-[14.5px] sm:text-[15px] leading-relaxed font-Barlow"
                    >
                        <span
                            className="w-1.5 h-1.5 rounded-full bg-[#1C1C1C] mt-2.25 shrink-0"
                            aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1">{renderPoint(point)}</div>
                    </li>
                ))}
            </ul>
        </aside>
    );
}
