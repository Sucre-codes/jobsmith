type PdfMake = {
  addVirtualFileSystem: (vfs: unknown) => void;
  createPdf: (doc: object) => { getBlob: () => Promise<Blob> };
};

const pick = <T>(m: unknown): T => ((m as { default?: T }).default ?? m) as T;

let ready: Promise<PdfMake> | null = null;

export function loadPdfMake(): Promise<PdfMake> {
  if (!ready) {
    ready = (async () => {
      const [core, fonts] = await Promise.all([
        import("pdfmake/build/pdfmake"),
        import("pdfmake/build/vfs_fonts"),
      ]);
      const pdfMake = pick<PdfMake>(core);
      pdfMake.addVirtualFileSystem(pick<object>(fonts));
      return pdfMake;
    })();
    ready.catch(() => {
      ready = null;
    });
  }
  return ready;
}

function deepClone<T>(value: T): T {
  if (Array.isArray(value)) return value.map(deepClone) as unknown as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, v] of Object.entries(value as Record<string, unknown>)) {
      out[key] = deepClone(v);
    }
    return out as T;
  }
  return value;
}

export async function makePdfBlob(doc: object): Promise<Blob> {
  const pdfMake = await loadPdfMake();
  return pdfMake.createPdf(deepClone(doc)).getBlob();
}