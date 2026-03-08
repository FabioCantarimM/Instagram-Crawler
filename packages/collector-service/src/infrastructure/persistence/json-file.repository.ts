import { writeJsonFile, readJsonFile } from '@ig/shared';
import type { ScraperResult } from '@ig/shared';

export class JsonFileRepository {
  save(targetProfile: string, result: ScraperResult): void {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filePath = `./data/${targetProfile}_${timestamp}.json`;
    writeJsonFile(filePath, result);
  }

  load(filePath: string): ScraperResult | null {
    return readJsonFile<ScraperResult>(filePath);
  }
}
