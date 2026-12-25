import type { HabitColor, MoodType } from '../types/bloom';

export interface PastelToken {
  label: string;
  tileBg: string;
  fill: string;
  fillStrong: string;
  ink: string;
  ring: string;
  flowerPetal: string;
  flowerCenter: string;
  badgeBg: string;
}

export const PASTEL_PALETTE: Record<HabitColor, PastelToken> = {
  sky: {
    label: 'Dusty Sky',
    tileBg: '#d8dee0',
    fill: '#a6c0d3',
    fillStrong: '#7195b2',
    ink: '#3f5a6e',
    ring: '#5b81a0',
    flowerPetal: '#8baec8',
    flowerCenter: '#eee4cb',
    badgeBg: 'rgba(113, 149, 178, 0.22)',
  },
  blush: {
    label: 'Terracotta Blush',
    tileBg: '#dfd6d1',
    fill: '#d5aea2',
    fillStrong: '#b57b6b',
    ink: '#6a4439',
    ring: '#9e6253',
    flowerPetal: '#cb8878',
    flowerCenter: '#f0dfaf',
    badgeBg: 'rgba(181, 123, 107, 0.22)',
  },
  lavender: {
    label: 'Muted Lavender',
    tileBg: '#d9d6de',
    fill: '#b4b0d1',
    fillStrong: '#847eb2',
    ink: '#48426f',
    ring: '#6f699d',
    flowerPetal: '#928bc2',
    flowerCenter: '#e9def2',
    badgeBg: 'rgba(132, 126, 178, 0.22)',
  },
  sage: {
    label: 'Sage Green',
    tileBg: '#d6dcd4',
    fill: '#aec5b0',
    fillStrong: '#739879',
    ink: '#3f5c45',
    ring: '#5f8666',
    flowerPetal: '#84a88b',
    flowerCenter: '#efe8cf',
    badgeBg: 'rgba(115, 152, 121, 0.22)',
  },
  sand: {
    label: 'Warm Sand',
    tileBg: '#dfd9d0',
    fill: '#cfc0aa',
    fillStrong: '#a78c6d',
    ink: '#5d4b37',
    ring: '#937758',
    flowerPetal: '#c7a47f',
    flowerCenter: '#f5efe2',
    badgeBg: 'rgba(167, 140, 109, 0.22)',
  },
  mauve: {
    label: 'Dusty Mauve',
    tileBg: '#ddd6dc',
    fill: '#cbb3c9',
    fillStrong: '#a07e9d',
    ink: '#5d435a',
    ring: '#8d6a8a',
    flowerPetal: '#bd92b8',
    flowerCenter: '#f0e2ec',
    badgeBg: 'rgba(160, 126, 157, 0.22)',
  },
};

export const MOOD_META: Record<MoodType, { label: string; color: string; tint: string; dot: string; description: string }> = {
  radiant: { label: 'Radiant', color: '#8f6448', tint: '#eadfd3', dot: '#c88d68', description: 'Bright, light & energized' },
  calm: { label: 'Calm', color: '#46624a', tint: '#dde6dc', dot: '#7f9f84', description: 'Peaceful & grounded' },
  content: { label: 'Content', color: '#4a6274', tint: '#dce5eb', dot: '#7d9db4', description: 'Steady & warm' },
  tender: { label: 'Tender', color: '#6b4d68', tint: '#e7dde6', dot: '#a883a4', description: 'Soft & reflective' },
  tired: { label: 'Tired', color: '#4d4870', tint: '#e0ddec', dot: '#8781b0', description: 'Low energy, needing rest' },
  anxious: { label: 'Unsettled', color: '#7a4a41', tint: '#ebd9d5', dot: '#b97e72', description: 'Busy mind, breathe slow' },
};

export const BOOK_SPINE_SWATCHES = [
  { spine: '#4c718f', accent: '#d9c89f' },
  { spine: '#b3994b', accent: '#efe3bd' },
  { spine: '#8d3b62', accent: '#e7ceda' },
  { spine: '#3f6e49', accent: '#d7e5d5' },
  { spine: '#a8473c', accent: '#f0d8d1' },
  { spine: '#693458', accent: '#decad7' },
  { spine: '#2f496c', accent: '#d8e1eb' },
  { spine: '#8ba8b0', accent: '#edf3f4' },
  { spine: '#9c6252', accent: '#ebd9d2' },
  { spine: '#6f6582', accent: '#dfdbe8' },
  { spine: '#3f7b7a', accent: '#c7dddd' },
  { spine: '#b5904b', accent: '#f0e2c3' },
];
