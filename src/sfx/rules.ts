import type { SfxCategory } from './types';

export type SfxRule = {
  category: SfxCategory;
  patterns: RegExp[];
};

export const SFX_RULES: SfxRule[] = [
  {
    category: 'impact',
    patterns: [/쾅|꽝|콰+아*앙+|쿵|쿠궁|탕|펑|퍽|빡|빠악|BO+M|BANG|THUD/i],
  },
  {
    category: 'crash',
    patterns: [/와장창|쨍그랑|쿠과광|우르릉|CRASH|CLANG/i],
  },
  {
    category: 'whoosh',
    patterns: [/휘+이*|휙|후+우+|우우+|슈+|쓔+|스윽|WHOOSH|SWOOSH|SWISH/i],
  },
  {
    category: 'slash',
    patterns: [/촤악|촥|슥|삭|챙|카앙|챡|SLASH|SHING/i],
  },
  {
    category: 'footstep',
    patterns: [/뚜벅|저벅|타박|또각|쿵쿵|STEP|TAP/i],
  },
  {
    category: 'heartbeat',
    patterns: [/두근|쿵쾅|심쿵|THUMP|DOKI/i],
  },
  {
    category: 'electric',
    patterns: [/지직|찌릿|파직|번쩍|삐익|BZZ|ZAP|SPARK/i],
  },
  {
    category: 'liquid',
    patterns: [/첨벙|철퍽|찰박|주르륵|뚝뚝|SPLASH|DRIP/i],
  },
  {
    category: 'ambient',
    patterns: [/고오오|웅|우우웅|끼익|SILENCE|HUM/i],
  },
];

export function matchSfxRule(text: string): SfxRule | undefined {
  return SFX_RULES.find((rule) => rule.patterns.some((pattern) => pattern.test(text)));
}
