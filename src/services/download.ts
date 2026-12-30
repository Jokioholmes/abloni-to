import { android } from './android';

export function download(name: string, text: string, type: string): void {
  const bridge = android();
  if (bridge) {
    bridge.saveFile(name, text, type.split(';')[0]);
    return;
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type }));
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
