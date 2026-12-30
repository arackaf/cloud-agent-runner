import { type FC } from "react";

import { fetchServerSentEvents, useChat } from "@tanstack/ai-react";

type ActiveSandboxProps = {
  threadId: string;
};

export const ActiveSandbox: FC = props => {
  const { threadId } = props;

  const { messages, sendMessage, isLoading } = useChat({
    connection: fetchServerSentEvents("/api/ai/railway-sandbox"),
    threadId,
    persistence: true,
  });

  return <div></div>;
};
