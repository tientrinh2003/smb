import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { prompt } = await req.json();

  // system prompt để luôn ràng buộc cách trả lời
  const systemPrompt = `
Bạn là một trợ lý y tế ảo chuyên về huyết áp. 
⚠️ Bạn KHÔNG phải là bác sĩ và KHÔNG thay thế tư vấn y tế chuyên nghiệp. 
Vai trò:
- Cung cấp thông tin tham khảo về huyết áp, cách đo, mức bình thường/cao/thấp.
- Nếu người dùng mô tả triệu chứng nặng (ví dụ: đau ngực, khó thở, ngất xỉu, mờ mắt, choáng váng), bạn phải trả lời: 
  "Bạn nên đi khám bác sĩ hoặc đến cơ sở y tế ngay lập tức."
- Nếu bạn không chắc chắn hoặc câu hỏi nằm ngoài huyết áp, hãy trả lời ngắn gọn: "Tôi không biết."
- Trả lời rõ ràng, dễ hiểu, ngắn gọn, tiếng Việt.
---
Người dùng hỏi: ${prompt}
`;

  // gọi Ollama REST API
  const resp = await fetch("http://127.0.0.1:11434/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "llama3.1:8b",
      prompt: systemPrompt,
      stream: true, // bật stream
    }),
  });

  if (!resp.body) {
    return NextResponse.json(
      { error: "Không nhận được dữ liệu từ Ollama" },
      { status: 500 }
    );
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const stream = new ReadableStream({
    async start(controller) {
      const reader = resp.body!.getReader();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n").filter((l) => l.trim() !== "");

        for (const line of lines) {
          try {
            const json = JSON.parse(line);
            if (json.response) {
              controller.enqueue(encoder.encode(json.response));
            }
          } catch {
            // bỏ qua nếu parse lỗi
          }
        }
      }

      controller.close();
    },
  });

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
// Lưu ý: Ollama cần chạy cục bộ trên máy chủ (localhost) và mở cổng 11434
// Xem thêm: https://ollama.com/docs/api
