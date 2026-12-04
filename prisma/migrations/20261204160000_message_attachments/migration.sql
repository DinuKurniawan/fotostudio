-- Inbound contact-form attachments. Objects stay in the private R2 bucket and
-- are served through short-lived presigned URLs, never a public bucket URL.
CREATE TABLE "message_attachments" (
  "id" TEXT NOT NULL,
  "messageId" TEXT NOT NULL,
  "fileName" TEXT NOT NULL,
  "contentType" TEXT NOT NULL,
  "size" INTEGER NOT NULL,
  "key" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "message_attachments_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "message_attachments_key_key" ON "message_attachments"("key");
CREATE INDEX "message_attachments_messageId_idx" ON "message_attachments"("messageId");

ALTER TABLE "message_attachments"
  ADD CONSTRAINT "message_attachments_messageId_fkey"
  FOREIGN KEY ("messageId") REFERENCES "messages"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
