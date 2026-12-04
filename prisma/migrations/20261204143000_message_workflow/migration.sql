-- Inbox workflow: read lifecycle, triage, reply log, and blocked senders.
-- Additive only; existing NEW/REPLIED/ARCHIVED messages keep their status.
ALTER TYPE "MessageStatus" ADD VALUE 'READ';
ALTER TYPE "MessageStatus" ADD VALUE 'SPAM';

CREATE TYPE "MessagePriority" AS ENUM ('LOW', 'NORMAL', 'HIGH');

ALTER TABLE "messages"
  ADD COLUMN "priority" "MessagePriority" NOT NULL DEFAULT 'NORMAL',
  ADD COLUMN "starred" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "spamAt" TIMESTAMP(3),
  ADD COLUMN "internalNote" TEXT,
  ADD COLUMN "assignedToId" TEXT,
  ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX "messages_assignedToId_status_idx" ON "messages"("assignedToId", "status");
ALTER TABLE "messages"
  ADD CONSTRAINT "messages_assignedToId_fkey"
  FOREIGN KEY ("assignedToId") REFERENCES "users"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "message_replies" (
  "id" TEXT NOT NULL,
  "messageId" TEXT NOT NULL,
  "actorId" TEXT,
  "actorNama" TEXT NOT NULL,
  "body" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "message_replies_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "message_replies_messageId_createdAt_idx" ON "message_replies"("messageId", "createdAt");
ALTER TABLE "message_replies"
  ADD CONSTRAINT "message_replies_messageId_fkey"
  FOREIGN KEY ("messageId") REFERENCES "messages"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "message_replies"
  ADD CONSTRAINT "message_replies_actorId_fkey"
  FOREIGN KEY ("actorId") REFERENCES "users"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "blocked_senders" (
  "id" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "reason" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "blocked_senders_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "blocked_senders_email_key" ON "blocked_senders"("email");
