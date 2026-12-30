import { useState, type FC, type SubmitEvent } from "react";
import { fetchServerSentEvents, useChat } from "@tanstack/ai-react";
import { LoaderCircle } from "lucide-react";

import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";

type ActiveSandboxProps = {
  threadId: string;
};

export const ActiveSandbox: FC<ActiveSandboxProps> = ({ threadId }) => {
  const [prompt, setPrompt] = useState("");

  const [evts, setEvts] = useState<string[]>([]);

  const { messages, sendMessage, isLoading, error, isHydrating } = useChat({
    connection: fetchServerSentEvents("/api/railway-sandbox"),
    threadId,
    persistence: true,
    onCustomEvent: (name, data, context) => {
      console.log(name);
      setEvts(prev => [...prev, JSON.stringify({ name, data, context }, null, 2)]);
    },
  });

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = prompt.trim();
    if (!text || isLoading) {
      return;
    }

    setPrompt("");
    void sendMessage(text);
  };

  return isHydrating ? (
    <LoaderCircle className="mx-auto size-8 animate-spin" aria-label="Loading" />
  ) : (
    <div className="flex flex-col gap-4 text-sm">
      <div className="flex flex-col gap-4">
        {evts.map((evt, idx) => (
          <p key={idx}>{evt}</p>
        ))}
      </div>
      {messages.map(({ id, role, parts }) => {
        // Tool calls and thinking aren't shown, so skip messages that have nothing else
        const textParts = parts.filter(part => part.type === "text");
        if (textParts.length === 0) {
          return null;
        }

        return (
          <div
            key={id}
            className={
              role === "user"
                ? "flex max-w-[75%] flex-col gap-2 self-end rounded-lg bg-muted px-4 py-2"
                : "flex w-full flex-col gap-2"
            }
          >
            {textParts.map((part, index) => (
              <p key={index} className="wrap-break-word whitespace-pre-wrap">
                {part.content}
              </p>
            ))}
          </div>
        );
      })}
      {isLoading && (
        <p role="status" className="flex items-center gap-2 text-muted-foreground">
          <LoaderCircle className="size-4 animate-spin" />
          Working...
        </p>
      )}
      {error && (
        <p role="alert" className="text-destructive">
          {error.message}
        </p>
      )}
      <form className="flex gap-2" onSubmit={onSubmit}>
        <Input
          aria-label="Message"
          placeholder="What should the agent do?"
          value={prompt}
          onChange={event => setPrompt(event.target.value)}
        />
        <Button type="submit" className="no-shift cursor-pointer" disabled={!prompt.trim() || isLoading}>
          Send
        </Button>
      </form>
    </div>
  );
};
