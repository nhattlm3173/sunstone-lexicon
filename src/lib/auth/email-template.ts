import { authConfig, locales, siteConfig } from "@/lib/app-config";

const palette = {
  cherry: "#c6124b",
  plum: "#291127",
  lime: "#d9f449",
  paper: "#fffafd",
  line: "#e4d7e0",
  desk: "#f2e9f0",
  muted: "#64535f",
} as const;

const emailCopy = {
  verification: {
    subject: "Xác minh email của bạn",
    title: "Xác minh email",
    description: "Xác minh địa chỉ email để mở sổ từ vựng và lưu tiến độ học của bạn.",
    action: "Xác minh email",
    color: palette.cherry,
    footer: "Nếu bạn không tạo tài khoản này, bạn có thể bỏ qua email.",
  },
  recovery: {
    subject: "Đặt lại mật khẩu của bạn",
    title: "Đặt lại mật khẩu",
    description: "Bạn vừa yêu cầu đặt lại mật khẩu cho tài khoản. Dùng liên kết bên dưới để tạo mật khẩu mới.",
    action: "Tạo mật khẩu mới",
    color: palette.plum,
    footer: "Nếu bạn không yêu cầu đặt lại mật khẩu, bạn có thể bỏ qua email.",
  },
} as const;

export type AuthEmailKind = keyof typeof emailCopy;

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderAuthEmail(kind: AuthEmailKind, actionUrl: string) {
  const copy = emailCopy[kind];
  const name = escapeHtml(siteConfig.name);
  const link = escapeHtml(actionUrl);
  const expiry = `Liên kết có hiệu lực trong ${authConfig.emailLinkExpiresInSeconds / 60} phút.`;
  const font = "Arial, Helvetica, sans-serif";

  return {
    subject: `${copy.subject} · ${siteConfig.name}`,
    text: `${copy.title}\n\n${copy.description}\n\n${copy.action}: ${actionUrl}\n${expiry}\n\n${copy.footer}\n${siteConfig.name}`,
    html: `<!doctype html>
<html lang="${locales.vietnamese}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${copy.subject}</title>
</head>
<body style="margin:0;padding:0;background:${palette.desk};color:${palette.plum};font-family:${font};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${copy.description}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:${palette.desk};">
    <tr>
      <td align="center" style="padding:28px 12px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:520px;">
          <tr>
            <td style="padding:24px;background:${copy.color};color:#ffffff;border-radius:20px 20px 0 0;font-family:${font};">
              <p style="margin:0 0 12px;font-size:13px;line-height:20px;font-weight:bold;letter-spacing:0.6px;">${name}</p>
              <h1 style="margin:0;font-size:30px;line-height:36px;letter-spacing:-0.8px;">${copy.title}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:24px;background:${palette.paper};border:1px solid ${palette.line};border-top:0;border-radius:0 0 20px 20px;color:${palette.plum};font-family:${font};">
              <p style="margin:0 0 22px;font-size:16px;line-height:26px;">${copy.description}</p>
              <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td bgcolor="${palette.lime}" style="border-radius:26px;">
                    <a href="${link}" style="display:inline-block;padding:14px 20px;color:${palette.plum};font-family:${font};font-size:15px;line-height:20px;font-weight:bold;text-decoration:none;border-radius:26px;">${copy.action}</a>
                  </td>
                </tr>
              </table>
              <p style="margin:14px 0 0;color:${palette.muted};font-size:13px;line-height:21px;">${expiry}</p>
              <p style="margin:22px 0 0;padding-top:16px;border-top:2px dashed ${palette.line};color:${palette.muted};font-size:13px;line-height:21px;">${copy.footer}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
  };
}
