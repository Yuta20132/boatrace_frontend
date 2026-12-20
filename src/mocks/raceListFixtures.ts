import type { RaceSummary } from '../features/races/api';
import { todayInJapan } from '../lib/datetime';
import {
  ALTERNATE_RACE_ID,
  CLOSED_PENDING_RACE_ID,
  DESIGN_RACE_ID,
  FICTIONAL_STADIUM_RACE_ID,
  raceSummaryForScenario,
  type MockScenario,
} from './raceFixtures';

/** Design-example meeting date. Keeps the existing fictional Omura 12R. */
export const MOCK_DESIGN_MEETING_DATE = '2026-12-19';

/** Fixed empty day so the list can show 「この日は開催がありません」. */
export const MOCK_EMPTY_MEETING_DATE = '2026-12-18';

/** Next calendar day after the design example, used so 翌日 changes the list. */
export const MOCK_ALTERNATE_MEETING_DATE = '2026-12-20';

function closedPendingRace(scenario: MockScenario): RaceSummary {
  return raceSummaryForScenario(scenario, CLOSED_PENDING_RACE_ID);
}

function fictionalStadiumRace(scenario: MockScenario): RaceSummary {
  return raceSummaryForScenario(scenario, FICTIONAL_STADIUM_RACE_ID);
}

function designDayRaces(scenario: MockScenario): RaceSummary[] {
  return [
    closedPendingRace(scenario),
    raceSummaryForScenario(scenario, DESIGN_RACE_ID),
    fictionalStadiumRace(scenario),
  ];
}

function alternateDayRaces(scenario: MockScenario): RaceSummary[] {
  return [
    closedPendingRace(scenario),
    raceSummaryForScenario(scenario, ALTERNATE_RACE_ID),
    raceSummaryForScenario(scenario, DESIGN_RACE_ID),
    fictionalStadiumRace(scenario),
  ];
}

function meetingDates(now: Date): Set<string> {
  const today = todayInJapan(now);
  const dates = new Set([
    MOCK_DESIGN_MEETING_DATE,
    MOCK_ALTERNATE_MEETING_DATE,
  ]);
  if (today !== MOCK_EMPTY_MEETING_DATE) {
    dates.add(today);
  }
  return dates;
}

/** Dates that the mock race list can return a meeting for. */
export function mockMeetingDates(now: Date = new Date()): string[] {
  return [...meetingDates(now)].sort();
}

export function mockRacesForDate(
  date: string | null,
  stadiumNumber: string | null,
  scenario: MockScenario,
  now: Date = new Date(),
): RaceSummary[] {
  if (!date || date === MOCK_EMPTY_MEETING_DATE || !meetingDates(now).has(date)) {
    return [];
  }

  const races =
    date === MOCK_DESIGN_MEETING_DATE
      ? designDayRaces(scenario)
      : alternateDayRaces(scenario);

  if (stadiumNumber === null) {
    return races;
  }

  return races.filter((race) => String(race.stadium_number) === stadiumNumber);
}
