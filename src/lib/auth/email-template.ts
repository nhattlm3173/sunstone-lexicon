import { authConfig, locales, siteConfig } from "@/lib/app-config";
import { emailColors } from "./email-colors.generated";

const emailCopy = {
  verification: {
    subject: "Xác minh email của bạn",
    title: "Xác minh email",
    description: "Xác minh địa chỉ email để mở sổ từ vựng và lưu tiến độ học của bạn.",
    action: "Xác minh email",
    footer: "Nếu bạn không tạo tài khoản này, bạn có thể bỏ qua email.",
  },
  recovery: {
    subject: "Đặt lại mật khẩu của bạn",
    title: "Đặt lại mật khẩu",
    description: "Bạn vừa yêu cầu đặt lại mật khẩu cho tài khoản. Dùng liên kết bên dưới để tạo mật khẩu mới.",
    action: "Tạo mật khẩu mới",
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
  const { light, dark } = emailColors;
  const header = kind === "verification" ? "primary" : "inverse";
  const headerText = kind === "verification" ? "primaryForeground" : "inverseForeground";

  return {
    subject: `${copy.subject} · ${siteConfig.name}`,
    text: `${copy.title}\n\n${copy.description}\n\n${copy.action}: ${actionUrl}\n${expiry}\n\n${copy.footer}\n${siteConfig.name}`,
    html: `<!doctype html>
<html lang="${locales.vietnamese}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <title>${copy.subject}</title>
  <style>
    @media (prefers-color-scheme: dark) {
      .email-desk { background-color: ${dark.background} !important; color: ${dark.foreground} !important; }
      .email-header { background-color: ${dark[header]} !important; color: ${dark[headerText]} !important; }
      .email-content { background-color: ${dark.surface} !important; color: ${dark.foreground} !important; border-color: ${dark.border} !important; }
      .email-action { background-color: ${dark.action} !important; }
      .email-action a { color: ${dark.actionForeground} !important; }
      .email-muted { color: ${dark.muted} !important; border-color: ${dark.border} !important; }
    }
  </style>
</head>
<body class="email-desk" style="margin:0;padding:0;background:${light.background};color:${light.foreground};font-family:${font};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${copy.description}</div>
  <table class="email-desk" role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:${light.background};">
    <tr>
      <td align="center" style="padding:28px 12px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:520px;">
          <tr>
            <td class="email-header" style="padding:24px;background:${light[header]};color:${light[headerText]};border-radius:20px 20px 0 0;font-family:${font};">
              <p style="margin:0 0 12px;font-size:13px;line-height:20px;font-weight:bold;letter-spacing:0.6px;">${name}</p>
              <h1 style="margin:0;font-size:30px;line-height:36px;letter-spacing:-0.8px;">${copy.title}</h1>
            </td>
          </tr>
          <tr>
            <td class="email-content" style="padding:24px;background:${light.surface};border:1px solid ${light.border};border-top:0;border-radius:0 0 20px 20px;color:${light.foreground};font-family:${font};">
              <p style="margin:0 0 22px;font-size:16px;line-height:26px;">${copy.description}</p>
              <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td class="email-action" bgcolor="${light.action}" style="border-radius:26px;">
                    <a href="${link}" style="display:inline-block;padding:14px 20px;color:${light.actionForeground};font-family:${font};font-size:15px;line-height:20px;font-weight:bold;text-decoration:none;border-radius:26px;">${copy.action}</a>
                  </td>
                </tr>
              </table>
              <p class="email-muted" style="margin:14px 0 0;color:${light.muted};font-size:13px;line-height:21px;">${expiry}</p>
              <p class="email-muted" style="margin:22px 0 0;padding-top:16px;border-top:2px dashed ${light.border};color:${light.muted};font-size:13px;line-height:21px;">${copy.footer}</p>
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
