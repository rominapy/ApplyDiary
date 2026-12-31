import { Router, type Request, type Response, type ErrorRequestHandler } from "express";
import multer from "multer";
import { requireAuth } from "../middleware/auth.js";
import { prisma } from "../utils/prisma.js";
import { storeFile, removeDocument, readDocument } from "../utils/document-store.js";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024, files: 1, fields: 0 } });
const route = (fn: (req: Request, res: Response) => Promise<void>): import("express").RequestHandler =>
  (req, res, next) => { void fn(req, res).catch(next); };

router.use(requireAuth);

router.get("/", route(async (req, res) => {
  const documents = await prisma.document.findMany({
    where: { userId: req.auth!.userId, deletedAt: null },
    orderBy: { createdAt: "desc" }
  });
  res.json({ data: documents });
}));

router.post("/", upload.single("file"), route(async (req, res) => {
  const file = req.file;
  if (!file) {
    res.status(400).json({ message: "File is required" });
    return;
  }
  const userId = req.auth!.userId;
  const url = await storeFile(userId, file.buffer);
  try {
    const document = await prisma.document.create({
      data: { userId, fileName: file.originalname, fileType: file.mimetype, fileSize: file.size, url }
    });
    res.status(201).json({ data: document });
  } catch (error) {
    await removeDocument(userId, url);
    throw error;
  }
}));

function findOwned(req: Request) {
  return prisma.document.findFirst({
    where: { id: req.params.id, userId: req.auth!.userId, deletedAt: null }
  });
}

router.get("/:id/download", route(async (req, res) => {
  const doc = await findOwned(req);
  if (!doc) {
    res.status(404).json({ message: "Document not found" });
    return;
  }
  const bytes = await readDocument(doc.userId, doc.url);
  res.attachment(doc.fileName).type("application/octet-stream")
    .set("Cache-Control", "private, no-store").send(bytes);
}));

router.delete("/:id", route(async (req, res) => {
  const doc = await findOwned(req);
  if (!doc) {
    res.status(404).json({ message: "Document not found" });
    return;
  }
  await removeDocument(doc.userId, doc.url);
  await prisma.document.update({ where: { id: doc.id }, data: { deletedAt: new Date() } });
  res.sendStatus(204);
}));

const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof multer.MulterError) {
    res.status(error.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({ message: "Invalid upload (maximum 10 MB)" });
  } else {
    res.status(503).json({ message: "Document operation unavailable" });
  }
};
router.use(handleError);
export default router;
