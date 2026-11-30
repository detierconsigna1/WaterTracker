import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Alert, Share } from 'react-native';

export async function shareCsv(filename: string, rows: (string | number)[][]): Promise<void> {
  const csv = rows
    .map((row) =>
      row
        .map((cell) => {
          const text = String(cell ?? '');
          return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
        })
        .join(','),
    )
    .join('\n');
  try {
    await Share.share({ title: filename, message: csv });
  } catch (error) {
    Alert.alert('Could not share CSV', error instanceof Error ? error.message : 'Please try again.');
  }
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function sharePdf(title: string, html: string): Promise<void> {
  try {
    const result = await Print.printToFileAsync({ html });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(result.uri, {
        mimeType: 'application/pdf',
        dialogTitle: title,
        UTI: 'com.adobe.pdf',
      });
    } else {
      Alert.alert('PDF created', `Saved to ${result.uri}`);
    }
  } catch (error) {
    Alert.alert('Could not create PDF', error instanceof Error ? error.message : 'Please try again.');
  }
}

export function reportHtml({
  title,
  subtitle,
  generatedAt,
  sections,
}: {
  title: string;
  subtitle: string;
  generatedAt: string;
  sections: { heading: string; rows: { label: string; value: string | number }[] }[];
}): string {
  const sectionHtml = sections
    .map(
      (section) => `
        <section>
          <h2>${escapeHtml(section.heading)}</h2>
          <table>
            <tbody>
              ${section.rows
                .map(
                  (row) =>
                    `<tr><th>${escapeHtml(row.label)}</th><td>${escapeHtml(String(row.value))}</td></tr>`,
                )
                .join('')}
            </tbody>
          </table>
        </section>`,
    )
    .join('');

  return `<!DOCTYPE html>
  <html>
    <head>
      <meta charset="utf-8" />
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0F1F2E; margin: 34px; }
        header { border-bottom: 3px solid #0288D1; padding-bottom: 14px; margin-bottom: 22px; }
        h1 { margin: 0 0 4px; font-size: 26px; color: #01579B; }
        p { margin: 0; color: #627D98; font-size: 13px; }
        h2 { font-size: 16px; margin: 24px 0 8px; color: #01579B; }
        table { width: 100%; border-collapse: collapse; font-size: 13px; }
        th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid #D9E2EC; }
        th { width: 44%; color: #627D98; font-weight: 600; }
        footer { margin-top: 30px; font-size: 11px; color: #829AB1; }
      </style>
    </head>
    <body>
      <header>
        <h1>${escapeHtml(title)}</h1>
        <p>${escapeHtml(subtitle)} · Generated ${escapeHtml(generatedAt)}</p>
      </header>
      ${sectionHtml}
      <footer>WaterTrack demo report. Data is stored locally on this device.</footer>
    </body>
  </html>`;
}
