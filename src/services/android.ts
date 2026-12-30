// Pont fourni par l'application Android : la WebView ne sait ni télécharger ni imprimer seule.
interface AndroidBridge {
  saveFile(name: string, content: string, type: string): void;
  print(): void;
}

export const android = (): AndroidBridge | undefined =>
  (window as Window & { AbloniAndroid?: AndroidBridge }).AbloniAndroid;
