import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { AppError } from "../middleware/error.middleware";

const root = fileURLToPath(new URL("../../storage/class-notes/", import.meta.url));
export const maxNoteBytes = 10 * 1024 * 1024;
const formats = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

function location(key: string) {
  if (!/^(?:[a-f0-9-]{36}\/){3}[a-f0-9-]{36}\.(pdf|doc|docx)$/i.test(key)) {
    throw new AppError(404, "Attachment not found");
  }
  return join(root, key);
}

export async function storeNote(file: File, batch: string, semester: string, course: string) {
  const extension = extname(file.name).toLowerCase();
  const bytes = Buffer.from(await file.arrayBuffer());
  const valid = extension === ".pdf" ? bytes.subarray(0, 5).toString() === "%PDF-" :
    extension === ".doc" ? bytes.subarray(0, 8).toString("hex") === "d0cf11e0a1b11ae1" :
    extension === ".docx" && bytes.subarray(0, 4).toString("hex") === "504b0304" &&
      bytes.includes("word/document.xml") && bytes.includes("[Content_Types].xml");
  if (!valid) throw new AppError(400, "Choose a PDF, DOC or DOCX document.");
  const fileKey = [batch, semester, course, randomUUID() + extension].join("/");
  const path = location(fileKey);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, bytes, { flag: "wx" });
  return { fileKey, fileName: file.name };
}

export async function removeNoteFile(key: string) {
  try {
    await unlink(location(key));
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
  }
}

export async function downloadNote(note?: { fileKey: string | null; fileName: string | null }) {
  if (!note?.fileKey || !note.fileName) throw new AppError(404, "Attachment not found");
  const data = await readFile(location(note.fileKey)).catch(() => {
    throw new AppError(404, "Attachment not found");
  });
  return new Response(new Uint8Array(data), { headers: {
    "Content-Type": formats[extname(note.fileKey) as keyof typeof formats],
    "Content-Disposition": "attachment; filename*=UTF-8''" + encodeURIComponent(note.fileName),
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  } });
}
