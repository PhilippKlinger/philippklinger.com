import { projectPageContent, ProjectPageContent } from './project-pages';
import { projects } from './projects';
import { TOPIC_A, TOPIC_B, TOPIC_C, findForbiddenTerm } from './testing/forbidden-terms';

const pages = Object.entries(projectPageContent) as [string, ProjectPageContent][];
const allText = JSON.stringify(projectPageContent);

const isFilled = (text: string) => text.trim().length > 0;
const wordsOf = (text: string) => text.match(/[\p{L}\d]+/gu) ?? [];

// Spec 16.3 (D9): a row of the block stays short enough to read in one go.
const MAX_WORDS = 70;

describe('projectPageContent', () => {
  it('covers exactly the four projects of the routes', () => {
    expect(Object.keys(projectPageContent)).toEqual(projects.map((project) => project.slug));
  });

  it.each(pages)('%s has one text of 70 words or less per row', (_slug, content) => {
    for (const row of ['architecture', 'decision', 'failure'] as const) {
      expect(isFilled(content[row]), row).toBe(true);
      expect(wordsOf(content[row]).length, row).toBeLessThanOrEqual(MAX_WORDS);
    }
  });

  it.each(pages)('%s names the trade-off of its decision', (_slug, content) => {
    expect(content.decision).toContain('Trade-off: ');
  });

  describe('the VPS platform', () => {
    const content = projectPageContent['vps-plattform']!;

    it('tells the real Trivy finding as its failure', () => {
      expect(content.failure).toContain('kritischen CVE in Brotli');
    });

    it('names no Kuma version, CVE count or date in its decision', () => {
      expect(content.decision).not.toMatch(/\d+\.\d+\.\d+|fünf|\d+ (kritische|CVE)/i);
    });

    it('leaves out what is not proven or not public', () => {
      expect(JSON.stringify(content)).not.toMatch(/ollama|telegram|bedrock|region/i);
    });
  });

  it.each(pages)('%s has an architecture of 2 to 6 parts', (_slug, content) => {
    expect(content.parts.length).toBeGreaterThanOrEqual(2);
    expect(content.parts.length).toBeLessThanOrEqual(6);
    expect(content.parts.every(isFilled)).toBe(true);
  });

  it('has no internal values', () => {
    expect(allText).not.toMatch(/\b\d{1,3}(\.\d{1,3}){3}\b/);
    expect(allText).not.toMatch(/\b[a-z][\w.-]*:\d{2,5}\b/i);
    expect(allText).not.toMatch(
      /\b[a-z]:[\\/]|\.\.[\\/]|\/(home|users|mnt)\/|\.worktrees|_claude-kit|bewerbungsprojekte|nd_app|docs\/|decisions\.md|backlog\.md|handoff\.md/i,
    );
  });

  it('has no private topics', async () => {
    expect(await findForbiddenTerm(allText, [TOPIC_A, TOPIC_B, TOPIC_C])).toBe(false);
  });

  it('does not suggest a foreign review', () => {
    expect(allText).not.toMatch(/reviewer|vier-augen|code review durch/i);
  });
});
