// Cloudflare Worker: браузеру отдаёт сайт, VPN-клиенту — «подписку» с сообщением «ЭТО САЙТ»
const SITE = "https://pizdukmod.github.io/PizdukVPN.Web"; // откуда брать сайт
const MSG_TITLE = "⛔ ЭТО САЙТ, А НЕ ПОДПИСКА";
const MSG_TEXT = "Это ссылка на САЙТ, а не на подписку!\nОткройте её в браузере и нажмите «Копировать» у нужной подписки.";

const b64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));

function isBrowser(req) {
  const dest = req.headers.get("Sec-Fetch-Dest");
  if (dest) return dest === "document";
  const ua = req.headers.get("User-Agent") || "";
  const accept = req.headers.get("Accept") || "";
  return /Mozilla/i.test(ua) && accept.includes("text/html") && !/Happ|v2ray|hiddify|streisand|clash|sing-box|nekobox/i.test(ua);
}

export default {
  async fetch(req) {
    const url = new URL(req.url);

    if (isBrowser(req)) {
      // обычный пользователь в браузере — отдаём сайт
      const r = await fetch(SITE + url.pathname.replace(/^\/$/, "/") + url.search, {
        headers: { "User-Agent": "Mozilla/5.0" },
      });
      return new Response(r.body, { status: r.status, headers: r.headers });
    }

    // VPN-клиент — отдаём «подписку» с одним фейковым конфигом и объявлением
    const fake =
      "vless://00000000-0000-0000-0000-000000000000@127.0.0.1:1" +
      "?encryption=none&security=none&type=tcp#" + encodeURIComponent(MSG_TITLE);

    return new Response(b64(fake), {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "profile-title": "base64:" + b64(MSG_TITLE),
        "announce": "base64:" + b64(MSG_TEXT),
        "profile-update-interval": "1",
        "Cache-Control": "no-store",
      },
    });
  },
};
