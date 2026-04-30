import * as deepl from 'deepl-node';

export interface Translator {
  translate(text: string, sourceLang: string, targetLang: string): Promise<string>;
}

export class DeepLTranslator implements Translator {
  private client: deepl.Translator;

  constructor(apiKey: string) {
    this.client = new deepl.Translator(apiKey);
  }

  async translate(text: string, sourceLang: string, targetLang: string): Promise<string> {
    const result = await this.client.translateText(
      text,
      sourceLang as deepl.SourceLanguageCode,
      targetLang as deepl.TargetLanguageCode,
      { preserveFormatting: true },
    );
    return Array.isArray(result) ? result.map((r) => r.text).join('\n') : result.text;
  }
}
