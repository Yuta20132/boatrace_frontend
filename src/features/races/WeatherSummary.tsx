import { IconWind, IconRipple, IconTemperature } from '@tabler/icons-react';
import { Group, Text } from '@mantine/core';
import { formatWeatherValue } from '../../lib/formatters';
import type { RaceWeather } from './api';

type WeatherSummaryProps = {
  weather: RaceWeather | null | undefined;
};

export function WeatherSummary({ weather }: WeatherSummaryProps) {
  return (
    <Group gap="lg" aria-label="気象">
      <Text><IconWind size={18} aria-hidden="true" />風速 {formatWeatherValue(weather?.wind_speed_mps, 'm/s')}</Text>
      <Text><IconRipple size={18} aria-hidden="true" />波高 {formatWeatherValue(weather?.wave_height_cm, 'cm')}</Text>
      <Text><IconTemperature size={18} aria-hidden="true" />水温 {formatWeatherValue(weather?.water_temperature_c, '℃')}</Text>
    </Group>
  );
}
