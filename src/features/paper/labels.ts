import type { PaperAction, PaperFamily, PaperStrategy } from './api';

export function paperFamilyLabel(family: PaperFamily | string): string {
  if (family === 'fixed') {
    return '固定版';
  }
  if (family === 'quarterly') {
    return '四半期版';
  }
  return family;
}

export function paperStrategyLabel(strategy: PaperStrategy | string): string {
  if (strategy === '4-B') {
    return '4-B';
  }
  if (strategy === 'at_least_two') {
    return '2条件以上';
  }
  if (strategy === 'all_three') {
    return '3条件一致';
  }
  return strategy;
}

export function paperActionLabel(action: PaperAction | string): string {
  if (action === 'buy') {
    return '購入';
  }
  if (action === 'outside_rule') {
    return '見送り';
  }
  if (action === 'tie') {
    return '同票で見送り';
  }
  if (action === 'tailwind') {
    return '追い風で見送り';
  }
  if (action === 'wind_3') {
    return '風速3m以上で見送り';
  }
  return action;
}

export function paperOutcomeLabel(
  outcome: string | null | undefined,
): string {
  if (outcome === 'hit') {
    return '的中';
  }
  if (outcome === 'miss') {
    return '不的中';
  }
  if (outcome === 'refund') {
    return '返還';
  }
  return '未精算';
}
