import { NextResponse, type NextRequest } from "next/server";

// Log de acesso: uma linha JSON por requisição no stdout, que vai para o log
// "out" do PM2. Serve para investigar incidentes: quem chamou qual rota e com
// quais cabeçalhos de React Server Components / Server Actions (o ataque
// React2Shell chega como POST com o cabeçalho Next-Action).
//
// O IP vem do X-Forwarded-For. Sem esse cabeçalho, o Next usa o IP da conexão.
// Enquanto a porta 8080 aceitar conexões de qualquer origem, e não só da CDN,
// quem acessa direto pode forjar esse cabeçalho.

const STATIC_ASSET =
  /^\/_next\/(?:static|image)\/|\.(?:png|jpe?g|gif|svg|ico|webp|avif|css|js|map|woff2?|ttf)$/i;

function cut(value: string | null, max: number): string | undefined {
  if (!value) return undefined;
  return value.length > max ? `${value.slice(0, max)}…` : value;
}

export function proxy(request: NextRequest) {
  const { method, headers, nextUrl } = request;
  const isRead = method === "GET" || method === "HEAD";

  // GET de arquivo estático só gera volume. Outro método nesses caminhos é
  // suspeito e continua sendo registrado.
  if (!(isRead && STATIC_ASSET.test(nextUrl.pathname))) {
    console.log(
      JSON.stringify({
        t: new Date().toISOString(),
        ip: cut(headers.get("x-forwarded-for"), 200),
        m: method,
        p: cut(nextUrl.pathname, 300),
        q: cut(nextUrl.search, 300),
        rsc: cut(headers.get("rsc"), 10),
        action: cut(headers.get("next-action"), 100),
        tree: headers.has("next-router-state-tree") || undefined,
        ct: cut(headers.get("content-type"), 100),
        len: cut(headers.get("content-length"), 20),
        ua: cut(headers.get("user-agent"), 200),
        ref: cut(headers.get("referer"), 200),
      }),
    );
  }

  return NextResponse.next();
}
