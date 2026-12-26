import type {
  ProvisionalRacer,
  ProvisionalRacerRace,
} from '../features/racers/api';
import { mockMeetingDates, mockRacesForDate } from './raceListFixtures';
import { raceDetailForScenario } from './raceFixtures';

type RacerIdentity = {
  racer_name: string;
  racer_number: string;
};

function racesEnteredBy(
  racerNumber: string,
  now: Date,
): { identity: RacerIdentity | null; races: ProvisionalRacerRace[] } {
  let identity: RacerIdentity | null = null;
  const races: ProvisionalRacerRace[] = [];

  for (const date of mockMeetingDates(now)) {
    for (const race of mockRacesForDate(date, null, 'ready', now)) {
      const detail = raceDetailForScenario('ready', race.race_id);
      const entry = detail.entries.find(
        (item) => item.racer_number === racerNumber,
      );
      if (!entry) {
        continue;
      }
      identity = {
        racer_name: entry.racer_name ?? '',
        racer_number: entry.racer_number ?? racerNumber,
      };
      races.push({
        race_id: race.race_id,
        meeting_date_provisional: date,
        stadium_number: race.stadium_number,
        stadium_name: race.stadium_number === 24 ? '大村' : '仮置き場',
        race_number: race.race_number,
      });
    }
  }

  return { identity, races };
}

/**
 * Builds a mock racer from the existing fictional race fixtures.
 * Unknown registration numbers return null. This is not the API contract.
 */
export function mockRacerByNumber(
  racerNumber: string,
  now: Date = new Date(),
): ProvisionalRacer | null {
  const { identity, races } = racesEnteredBy(racerNumber, now);
  if (!identity) {
    return null;
  }
  return {
    racer_name: identity.racer_name,
    racer_number: identity.racer_number,
    races_provisional: races,
  };
}
