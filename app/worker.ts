import { pipeline, TextGenerationPipeline, env } from "@huggingface/transformers";

// Skip local model check
env.allowLocalModels = false;

// Use the Singleton pattern to enable lazy construction of the pipeline.
class PipelineSingleton {
    static task = "text-generation" as const;
    // SmolLM2 135M - small, fast, ONNX-optimized model
    static model = "onnx-community/SmolLM2-135M-Instruct-ONNX-GQA";
    static instance: Promise<TextGenerationPipeline> | null = null;

    static async getInstance(
        progress_callback: ((progress: { status: string; progress?: number; file?: string }) => void) | null = null
    ): Promise<TextGenerationPipeline> {
        if (this.instance === null) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            this.instance = (pipeline as any)(this.task, this.model, {
                progress_callback: progress_callback ?? undefined,
                dtype: "q4",  // Use quantized model for better performance
            }) as Promise<TextGenerationPipeline>;
        }
        return this.instance;
    }
}

// Message types
interface ProgressMessage {
    status: "initiate" | "download" | "progress" | "ready" | "done";
    file?: string;
    progress?: number;
}

interface CompleteMessage {
    status: "complete";
    output: string;
}

interface ErrorMessage {
    status: "error";
    error: string;
}

type WorkerMessage = ProgressMessage | CompleteMessage | ErrorMessage;

// Listen for messages from the main thread
self.addEventListener("message", async (event: MessageEvent<{ messages: Array<{ role: string; content: string }> }>) => {
    try {
        // Retrieve the text generation pipeline
        const generator = await PipelineSingleton.getInstance((x) => {
            // Track model loading progress
            self.postMessage(x as WorkerMessage);
        });

        // Format messages for the model
        const messages = event.data.messages;
        const lastMessage = messages[messages.length - 1];

        // SmolLM2 uses a simple chat format
        const prompt = `<|im_start|>user
${lastMessage.content}<|im_end|>
<|im_start|>assistant
`;

        // Generate response - use return_full_text: false to only get new tokens
        const output = await generator(prompt, {
            max_new_tokens: 256,
            do_sample: true,
            temperature: 0.7,
            top_p: 0.9,
            return_full_text: false,
        });

        // Extract the generated text
        const generatedText = Array.isArray(output)
            ? (output[0] as { generated_text: string }).generated_text
            : (output as { generated_text: string }).generated_text;

        // Clean up the response - remove any template tokens
        let response = generatedText
            .replace(/<\|im_end\|>/g, "")
            .replace(/<\|im_start\|>/g, "")
            .replace(/<\|endoftext\|>/g, "")
            .replace(/^(user|assistant)\s*/gi, "")
            .trim();

        // Send the output back to the main thread
        self.postMessage({
            status: "complete",
            output: response,
        } as CompleteMessage);
    } catch (error) {
        self.postMessage({
            status: "error",
            error: error instanceof Error ? error.message : "Unknown error",
        } as ErrorMessage);
    }
});
