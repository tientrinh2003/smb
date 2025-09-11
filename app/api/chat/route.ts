import { NextResponse } from "next/server";
import { spawn } from "child_process";

export async function POST(req: Request) {
  const { prompt } = await req.json();

  return new Promise<NextResponse>((resolve) => {
    let output = "";

    const ollama = spawn("ollama", ["run", "llama3.1:8b"], {
      stdio: ["pipe", "pipe", "pipe"],
    });

    ollama.stdin.write(prompt + "\n");
    ollama.stdin.end();

    ollama.stdout.on("data", (data) => {
      output += data.toString();
    });

    ollama.on("close", () => {
      resolve(NextResponse.json({ reply: output.trim() }));
    });
  });
}
