export class BodyTooLargeError extends Error {
    constructor() {
        super("Request body too large");
        this.name = "BodyTooLargeError";
    }
}

export async function readBodyWithLimit(request: Request, maxBytes: number): Promise<Uint8Array> {
    const declared = Number(request.headers.get("content-length"));
    if (Number.isFinite(declared) && declared > maxBytes) throw new BodyTooLargeError();

    if (!request.body) return new Uint8Array(0);

    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) {
            await reader.cancel();
            throw new BodyTooLargeError();
        }
        chunks.push(value);
    }

    const out = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks){
        out.set(chunk, offset);
        offset += chunk.byteLength;
    }
    return out;


}