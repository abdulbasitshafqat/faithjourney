import { cn } from "@/lib/utils";

export const TAJWEED_RULES: Record<string, { name: string; color: string; group: string }> = {
    h: { name: "Hamzat al-Wasl", color: "#8b8b8b", group: "Silent" },
    s: { name: "Silent letter", color: "#8b8b8b", group: "Silent" },
    l: { name: "Lam Shamsiyyah", color: "#8b8b8b", group: "Silent" },
    n: { name: "Normal madd", color: "#537fff", group: "Madd" },
    p: { name: "Permissible madd", color: "#4050ff", group: "Madd" },
    m: { name: "Necessary madd", color: "#1737d1", group: "Madd" },
    o: { name: "Obligatory madd", color: "#2144c1", group: "Madd" },
    q: { name: "Qalqalah", color: "#dd0008", group: "Qalqalah" },
    c: { name: "Ikhfa Shafawi", color: "#d500b7", group: "Ikhfa" },
    f: { name: "Ikhfa", color: "#9400a8", group: "Ikhfa" },
    w: { name: "Idgham Shafawi", color: "#58a600", group: "Idgham" },
    i: { name: "Iqlab", color: "#d86500", group: "Iqlab" },
    a: { name: "Idgham with Ghunnah", color: "#169777", group: "Idgham" },
    u: { name: "Idgham without Ghunnah", color: "#168600", group: "Idgham" },
    d: { name: "Idgham Mutajanisayn", color: "#777777", group: "Idgham" },
    b: { name: "Idgham Mutaqaribayn", color: "#777777", group: "Idgham" },
    g: { name: "Ghunnah", color: "#e56a00", group: "Ghunnah" },
};

interface TajweedPiece {
    text: string;
    rule?: string;
}

type TajweedToken =
    | { type: "word"; pieces: TajweedPiece[]; position: number }
    | { type: "space"; text: string };

function tokenizeTajweed(value: string): TajweedToken[] {
    const segments: TajweedPiece[] = [];
    const pattern = /\[([a-z]+)(?::(\d+))?\[([^\]]*)\]/g;
    let cursor = 0;
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(value)) !== null) {
        if (match.index > cursor) segments.push({ text: value.slice(cursor, match.index) });
        segments.push({ text: match[3], rule: match[1] });
        cursor = pattern.lastIndex;
    }
    if (cursor < value.length) segments.push({ text: value.slice(cursor) });

    const tokens: TajweedToken[] = [];
    let wordPieces: TajweedPiece[] = [];
    let wordPosition = 0;
    const flushWord = () => {
        if (!wordPieces.length) return;
        wordPosition += 1;
        tokens.push({ type: "word", pieces: wordPieces, position: wordPosition });
        wordPieces = [];
    };

    for (const segment of segments) {
        for (const part of segment.text.split(/(\s+)/u)) {
            if (!part) continue;
            if (/^\s+$/u.test(part)) {
                flushWord();
                tokens.push({ type: "space", text: part });
            } else {
                wordPieces.push({ text: part, rule: segment.rule });
            }
        }
    }
    flushWord();
    return tokens;
}

export function TajweedText({ value, activeWordPosition = null }: { value: string; activeWordPosition?: number | null }) {
    return <>{tokenizeTajweed(value).map((token, tokenIndex) => {
        if (token.type === "space") return <span key={`space-${tokenIndex}`}>{token.text}</span>;
        const position = token.position;
        return (
            <span
                key={`word-${tokenIndex}`}
                className={cn("fj-quran-word", activeWordPosition === position && "fj-quran-word-active")}
                data-word-position={position}
                aria-current={activeWordPosition === position ? "true" : undefined}
            >
                {token.pieces.map((piece, pieceIndex) => {
                    if (!piece.rule) return <span key={pieceIndex}>{piece.text}</span>;
                    const rule = TAJWEED_RULES[piece.rule];
                    return (
                        <span
                            key={pieceIndex}
                            title={rule?.name || "Tajweed rule"}
                            data-tajweed-rule={piece.rule}
                            style={{ color: rule?.color || "currentColor" }}
                            className="font-bold"
                        >
                            {piece.text}
                        </span>
                    );
                })}
            </span>
        );
    })}</>;
}

export function QuranWordText({ value, activeWordPosition = null }: { value: string; activeWordPosition?: number | null }) {
    const words = value.trim().split(/\s+/u).filter(Boolean);
    return <>{words.map((word, index) => {
        const position = index + 1;
        return (
            <span key={`word-${index}`}>
                <span
                    className={cn("fj-quran-word", activeWordPosition === position && "fj-quran-word-active")}
                    data-word-position={position}
                    aria-current={activeWordPosition === position ? "true" : undefined}
                >
                    {word}
                </span>
                {index < words.length - 1 ? " " : null}
            </span>
        );
    })}</>;
}

export function TajweedLegend() {
    const groups = [
        { label: "Madd", color: TAJWEED_RULES.n.color },
        { label: "Ghunnah", color: TAJWEED_RULES.g.color },
        { label: "Ikhfa", color: TAJWEED_RULES.f.color },
        { label: "Idgham", color: TAJWEED_RULES.a.color },
        { label: "Qalqalah", color: TAJWEED_RULES.q.color },
        { label: "Silent", color: TAJWEED_RULES.h.color },
    ];
    return (
        <div className="flex flex-wrap gap-x-4 gap-y-2" aria-label="Tajweed colour key">
            {groups.map((group) => <span key={group.label} className="inline-flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: group.color }} />{group.label}</span>)}
        </div>
    );
}
