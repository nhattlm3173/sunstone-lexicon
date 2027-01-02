import { authConfig, locales, siteConfig } from '@/lib/app-config';
import { emailColors } from './email-colors.generated';

const emailCopy = {
  verification: {
    subject: 'Xác minh email của bạn',
    tab: 'Đăng ký',
    title: 'Xác minh email',
    description:
      'Xác nhận địa chỉ email này để mở sổ từ vựng và lưu tiến độ học của bạn.',
    action: 'Xác minh email',
    footer: 'Nếu bạn không tạo tài khoản này, bạn có thể bỏ qua email.',
  },
  recovery: {
    subject: 'Đặt lại mật khẩu của bạn',
    tab: 'Bảo mật',
    title: 'Đặt lại mật khẩu',
    description:
      'Bạn vừa yêu cầu đặt lại mật khẩu cho tài khoản. Dùng liên kết bên dưới để tạo mật khẩu mới.',
    action: 'Tạo mật khẩu mới',
    footer: 'Nếu bạn không yêu cầu đặt lại mật khẩu, bạn có thể bỏ qua email.',
  },
} as const;

export type AuthEmailKind = keyof typeof emailCopy;

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderAuthEmail(kind: AuthEmailKind, actionUrl: string) {
  const copy = emailCopy[kind];
  const name = escapeHtml(siteConfig.name);
  const link = escapeHtml(actionUrl);
  const expiry = `Liên kết có hiệu lực trong ${authConfig.emailLinkExpiresInSeconds / 60} phút.`;
  const font = 'Arial, Helvetica, sans-serif';
  const { light, dark } = emailColors;
  const folder = kind === 'verification' ? 'action' : 'peach';
  const table =
    'role="presentation" cellspacing="0" cellpadding="0" border="0"';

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
      .email-folder { background-color: ${dark[folder]} !important; color: ${dark.foreground} !important; }
      .email-paper { background-color: ${dark.stock} !important; color: ${dark.foreground} !important; border-color: ${dark.border} !important; }
      .email-stamp { background-color: ${dark.highlight} !important; color: ${dark.foreground} !important; }
      .email-action { background-color: ${dark.primary} !important; }
      .email-action a { color: ${dark.primaryForeground} !important; }
      .email-muted { color: ${dark.muted} !important; border-color: ${dark.border} !important; }
    }
  </style>
</head>
<body class="email-desk" style="margin:0;padding:0;background:${light.background};color:${light.foreground};font-family:${font};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${copy.description}</div>
  <table ${table} width="100%" class="email-desk" bgcolor="${light.background}">
    <tr>
      <td align="center" style="padding:30px 12px;">
        <table ${table} width="100%" style="max-width:540px;">
          <tr>
            <td style="padding-left:14px;">
              <table ${table}>
                <tr>
                  <td class="email-folder" bgcolor="${light[folder]}" style="padding:10px 24px 6px;border-radius:14px 14px 0 0;color:${light.foreground};font:700 12px/18px ${font};text-transform:uppercase;letter-spacing:1.6px;">${copy.tab}</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="email-folder" bgcolor="${light[folder]}" style="padding:14px 12px 18px;border-radius:12px 20px 20px 20px;">
              <table ${table} width="100%">
                <tr>
                  <td class="email-paper" bgcolor="${light.stock}" style="border:1px solid ${light.border};border-bottom-width:4px;border-radius:8px;padding:24px 20px;color:${light.foreground};font-family:${font};">
                    <table ${table} width="100%">
                      <tr>
                        <td class="email-stamp" width="40" align="center" bgcolor="${light.highlight}" style="border-radius:8px;color:${light.foreground};font:700 19px/40px Georgia,serif;">Aa</td>
                        <td style="padding-left:10px;font:700 16px/22px ${font};">${name}</td>
                      </tr>
                    </table>
                    <h1 style="margin:24px 0 10px;font:700 28px/34px ${font};letter-spacing:-.7px;">${copy.title}</h1>
                    <p style="margin:0 0 22px;font-size:16px;line-height:25px;">${copy.description}</p>
                    <table ${table}>
                      <tr>
                        <td class="email-action" bgcolor="${light.primary}" style="border-radius:24px;mso-padding-alt:14px 22px;">
                          <a href="${link}" style="display:inline-block;padding:14px 22px;color:${light.primaryForeground};font:700 16px/20px ${font};text-decoration:none;">${copy.action} &nbsp;→</a>
                        </td>
                      </tr>
                    </table>
                    <p class="email-muted" style="margin:12px 0 0;color:${light.muted};font-size:14px;line-height:22px;">${expiry}</p>
                    <p class="email-muted" style="margin:23px 0 0;padding-top:16px;border-top:2px dashed ${light.border};color:${light.muted};font-size:13px;line-height:21px;">${copy.footer}</p>
                  </td>
                </tr>
              </table>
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
