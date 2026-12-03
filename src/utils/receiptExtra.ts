export interface ReceiptExtra {
    tendered: number
    change: number
}

const key = (saleId: string) => `receipt-extra-${saleId}`

export function saveReceiptExtra(saleId: string, extra: ReceiptExtra) {
    try {
        localStorage.setItem(key(saleId), JSON.stringify(extra))
    } catch {
        // storage full or blocked: the invoice still prints without it
    }
}

export function loadReceiptExtra(saleId: string): ReceiptExtra | null {
    try {
        const raw = localStorage.getItem(key(saleId))
        return raw ? (JSON.parse(raw) as ReceiptExtra) : null
    } catch {
        return null
    }
}
