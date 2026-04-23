-- CreateTable
CREATE TABLE "system_chats" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "system_chats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system_chat_keys" (
    "id" TEXT NOT NULL,
    "chatId" TEXT NOT NULL,
    "encryptedKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "system_chat_keys_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system_messages" (
    "id" TEXT NOT NULL,
    "chatId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "authTag" TEXT NOT NULL,
    "initialVector" TEXT,
    "isEdited" BOOLEAN NOT NULL DEFAULT false,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "system_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "system_chats_userId_key" ON "system_chats"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "system_chat_keys_chatId_key" ON "system_chat_keys"("chatId");

-- AddForeignKey
ALTER TABLE "system_chat_keys" ADD CONSTRAINT "system_chat_keys_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "system_chats"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "system_messages" ADD CONSTRAINT "system_messages_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "system_chats"("id") ON DELETE CASCADE ON UPDATE CASCADE;
