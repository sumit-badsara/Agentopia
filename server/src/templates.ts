import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import { parse, stringify } from 'yaml';
import { randomUUID } from 'crypto';
import type { Template } from './types.js';

export class TemplateManager {
  private builtinDir: string;
  private userDir: string;

  constructor(builtinDir: string, userDir: string) {
    this.builtinDir = builtinDir;
    this.userDir = userDir;

    if (!existsSync(this.userDir)) {
      mkdirSync(this.userDir, { recursive: true });
    }
  }

  getAll(): Template[] {
    const builtins = this.loadFromDir(this.builtinDir, true);
    const user = this.loadFromDir(this.userDir, false);
    return [...builtins, ...user];
  }

  get(id: string): Template | undefined {
    return this.getAll().find((t) => t.id === id);
  }

  create(template: Omit<Template, 'id' | 'builtin'>): Template {
    const t: Template = {
      ...template,
      id: randomUUID(),
      builtin: false,
    };

    const filename = `${t.name.toLowerCase().replace(/\s+/g, '-')}.yaml`;
    const filepath = join(this.userDir, filename);

    const yamlContent = stringify({
      name: t.name,
      description: t.description,
      type: t.type,
      variables: t.variables,
      prompt: t.prompt,
    });

    writeFileSync(filepath, yamlContent, 'utf-8');
    return t;
  }

  private loadFromDir(dir: string, builtin: boolean): Template[] {
    if (!existsSync(dir)) return [];

    const templates: Template[] = [];
    const files = readdirSync(dir).filter((f) => f.endsWith('.yaml') || f.endsWith('.yml'));

    for (const file of files) {
      try {
        const content = readFileSync(join(dir, file), 'utf-8');
        const data = parse(content);
        templates.push({
          id: file.replace(/\.(yaml|yml)$/, ''),
          name: data.name || file,
          description: data.description || '',
          type: data.type || 'general',
          variables: data.variables || [],
          prompt: data.prompt || '',
          builtin,
        });
      } catch {
        // Skip invalid files
      }
    }

    return templates;
  }
}
