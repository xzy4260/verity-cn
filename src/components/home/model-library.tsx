"use client";

import { useT } from "@/components/locale-provider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShotFrame } from "@/components/home/shot-frame";

const KINDS = [
  {
    value: "llm",
    src: "/home/models-llm.webp",
    captionKey: "page.169",
    models: [
      "MiniMind-3-MoE",
      "Qwen2.5 0.5B Instruct",
      "Qwen2.5 1.5B Instruct",
      "Llama-3.2-1B-Instruct",
    ],
  },
  {
    value: "stt",
    src: "/home/models-stt.webp",
    captionKey: "page.170",
    models: [
      "vosk-model-small-cn",
      "vosk-model-small-en-us",
      "vosk-model-small-ru",
      "vosk-model-small-de",
    ],
  },
  {
    value: "tts",
    src: "/home/models-tts.webp",
    captionKey: "page.171",
    models: [
      "vits-icefall-zh-aishell3",
      "vits-zh-hf-fanchen-wnj",
      "sherpa-onnx-vits-zh-ll",
      "vits-zh-hf-theresa",
    ],
  },
] as const;

/** 模型库：LLM / STT / TTS 三类模型，按需下载 */
export function ModelLibrary() {
  const t = useT();

  return (
    <Tabs defaultValue="llm" className="gap-4">
      <TabsList className="w-full sm:w-fit">
        {KINDS.map((k) => (
          <TabsTrigger key={k.value} value={k.value} className="font-mono">
            {k.value.toUpperCase()}
          </TabsTrigger>
        ))}
      </TabsList>

      {KINDS.map((k) => (
        <TabsContent key={k.value} value={k.value} className="mt-0 space-y-4">
          <ShotFrame
            src={k.src}
            alt={t(k.captionKey)}
            width={854}
            height={480}
            label={k.value}
            caption={t(k.captionKey)}
          />
          <ul className="flex flex-wrap gap-2">
            {k.models.map((m) => (
              <li
                key={m}
                className="max-w-full truncate rounded-lg border border-border/60 bg-background/60 px-2.5 py-1 font-mono text-xs text-muted-foreground"
              >
                {m}
              </li>
            ))}
          </ul>
        </TabsContent>
      ))}
    </Tabs>
  );
}
